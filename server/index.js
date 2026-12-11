'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const REPO_FULL_NAME = process.env.REPO_FULL_NAME || 'khanh270596-create/task-dashboard';
const COOKIE_NAME = 'store_dashboard_session';
const STATE_COOKIE = 'store_dashboard_oauth_state';
const SESSION_TTL_SECONDS = 8 * 60 * 60;
const STATUS_FILE = path.join(__dirname, '..', 'data', 'public-status.json');

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
  });
  next();
});
app.use(express.json({ limit: '12kb', strict: true }));

function cookieOptions(maxAge) {
  return ['Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=' + maxAge, process.env.NODE_ENV === 'production' ? 'Secure' : ''].filter(Boolean).join('; ');
}

function readCookies(req) {
  const result = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0) continue;
    const key = part.slice(0, separator).trim();
    try { result[key] = decodeURIComponent(part.slice(separator + 1).trim()); } catch { /* Ignore malformed cookie values. */ }
  }
  return result;
}

function constantTimeEqual(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function adminLogins() {
  return (process.env.GITHUB_ADMIN_LOGINS || '').split(',').map((name) => name.trim().toLowerCase()).filter(Boolean);
}

function secretIsReady() {
  return typeof process.env.SESSION_SECRET === 'string' && process.env.SESSION_SECRET.length >= 32;
}

function configurationMissing() {
  const missing = [];
  if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET || !process.env.GITHUB_CALLBACK_URL) missing.push('GitHub OAuth');
  if (adminLogins().length === 0) missing.push('Danh sách tài khoản quản trị');
  if (!secretIsReady()) missing.push('Khóa phiên bảo mật');
  if (!process.env.GITHUB_ISSUES_TOKEN) missing.push('GitHub token chỉ có quyền Issues');
  if (!REPO_FULL_NAME.includes('/')) missing.push('Tên kho GitHub');
  return missing;
}

function sessionSignature(payload) {
  return crypto.createHmac('sha256', process.env.SESSION_SECRET).update(payload).digest('base64url');
}

function createSession(login) {
  const payload = Buffer.from(JSON.stringify({ login, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS })).toString('base64url');
  return payload + '.' + sessionSignature(payload);
}

function readSession(req) {
  if (!secretIsReady()) return null;
  const token = readCookies(req)[COOKIE_NAME] || '';
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return null;
  if (!constantTimeEqual(sessionSignature(payload), signature)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (typeof session.login !== 'string' || !Number.isFinite(session.exp) || session.exp <= Date.now() / 1000) return null;
    if (!adminLogins().includes(session.login.toLowerCase())) return null;
    return session;
  } catch { return null; }
}

function setSessionCookie(res, login) {
  res.append('Set-Cookie', COOKIE_NAME + '=' + encodeURIComponent(createSession(login)) + '; ' + cookieOptions(SESSION_TTL_SECONDS));
}

function clearCookie(res, name) {
  res.append('Set-Cookie', name + '=; ' + cookieOptions(0));
}

function sameOrigin(req) {
  const origin = req.get('origin');
  if (!origin) return false;
  try {
    const expected = process.env.PUBLIC_BASE_URL || (req.protocol + '://' + req.get('host'));
    return new URL(origin).origin === new URL(expected).origin;
  } catch { return false; }
}

function sendSetupRequired(res) {
  return res.status(503).json({ error: 'Khu vực quản trị chưa được cấu hình.' });
}

function requireAdmin(req, res, next) {
  if (configurationMissing().length) return sendSetupRequired(res);
  const session = readSession(req);
  if (!session) return res.status(401).json({ error: 'Cần đăng nhập bằng tài khoản GitHub được cho phép.' });
  req.admin = session;
  next();
}

function githubRepoPath() {
  const parts = REPO_FULL_NAME.split('/');
  if (parts.length !== 2 || parts.some((part) => !part)) throw new Error('Tên kho GitHub không hợp lệ.');
  return parts.map(encodeURIComponent).join('/');
}

async function githubRequest(endpoint, options = {}) {
  const response = await fetch('https://api.github.com/repos/' + githubRepoPath() + endpoint, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: 'Bearer ' + process.env.GITHUB_ISSUES_TOKEN,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error('GitHub API trả về lỗi.');
    error.status = response.status === 401 || response.status === 403 ? 502 : response.status;
    throw error;
  }
  return payload;
}

app.get('/healthz', (_req, res) => res.json({ ok: true }));

app.get('/api/status', (_req, res) => {
  try {
    const status = JSON.parse(fs.readFileSync(STATUS_FILE, 'utf8'));
    res.set('Cache-Control', 'public, max-age=60');
    return res.json(status);
  } catch {
    return res.status(503).json({ error: 'Chưa có trạng thái dự án.' });
  }
});

app.get('/api/admin/session', (req, res) => {
  const missing = configurationMissing();
  const session = readSession(req);
  res.set('Cache-Control', 'no-store');
  return res.json({ ready: missing.length === 0, authenticated: Boolean(session), login: session?.login || '', repo: REPO_FULL_NAME, missing });
});

app.get('/auth/github', (_req, res) => {
  if (configurationMissing().length) return res.redirect(303, '/admin?setup=required');
  const state = crypto.randomBytes(32).toString('base64url');
  res.append('Set-Cookie', STATE_COOKIE + '=' + encodeURIComponent(state) + '; ' + cookieOptions(600));
  const authorize = new URL('https://github.com/login/oauth/authorize');
  authorize.searchParams.set('client_id', process.env.GITHUB_CLIENT_ID);
  authorize.searchParams.set('redirect_uri', process.env.GITHUB_CALLBACK_URL);
  authorize.searchParams.set('scope', 'read:user');
  authorize.searchParams.set('state', state);
  return res.redirect(302, authorize.toString());
});

app.get('/auth/github/callback', async (req, res) => {
  const cookies = readCookies(req);
  const state = typeof req.query.state === 'string' ? req.query.state : '';
  clearCookie(res, STATE_COOKIE);
  if (configurationMissing().length || !state || !cookies[STATE_COOKIE] || !constantTimeEqual(state, cookies[STATE_COOKIE]) || typeof req.query.code !== 'string') {
    return res.redirect(303, '/admin?auth=failed');
  }
  try {
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code: req.query.code, redirect_uri: process.env.GITHUB_CALLBACK_URL }),
    });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) return res.redirect(303, '/admin?auth=failed');
    const userResponse = await fetch('https://api.github.com/user', { headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + tokenData.access_token, 'X-GitHub-Api-Version': '2022-11-28' } });
    const user = await userResponse.json();
    const login = typeof user.login === 'string' ? user.login : '';
    if (!userResponse.ok || !adminLogins().includes(login.toLowerCase())) return res.redirect(303, '/admin?auth=not-allowed');
    setSessionCookie(res, login);
    return res.redirect(303, '/admin');
  } catch {
    return res.redirect(303, '/admin?auth=failed');
  }
});

app.get('/api/admin/issues', requireAdmin, async (_req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const payload = await githubRequest('/issues?state=all&per_page=100&sort=updated&direction=desc');
    const issues = Array.isArray(payload) ? payload.filter((item) => !item.pull_request).map((item) => ({
      number: item.number,
      title: item.title,
      state: item.state,
      updated_at: item.updated_at,
      html_url: item.html_url,
      labels: Array.isArray(item.labels) ? item.labels.map((label) => ({ name: label.name })) : [],
    })) : [];
    return res.json({ issues });
  } catch (error) {
    return res.status(error.status || 502).json({ error: 'Không thể tải GitHub Issues. Kiểm tra token và quyền truy cập kho.' });
  }
});

app.post('/api/admin/issues', requireAdmin, async (req, res) => {
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Yêu cầu không cùng nguồn với trang quản trị.' });
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
  if (!title || title.length > 180 || body.length > 4000) return res.status(400).json({ error: 'Tiêu đề hoặc mô tả không hợp lệ.' });
  try {
    const issue = await githubRequest('/issues', { method: 'POST', body: JSON.stringify({ title, body }) });
    return res.status(201).json({ number: issue.number, title: issue.title, html_url: issue.html_url });
  } catch (error) {
    return res.status(error.status || 502).json({ error: 'Không thể tạo GitHub Issue. Kiểm tra quyền Issues của token.' });
  }
});

app.patch('/api/admin/issues/:number', requireAdmin, async (req, res) => {
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Yêu cầu không cùng nguồn với trang quản trị.' });
  const number = Number(req.params.number);
  const state = req.body?.state;
  if (!Number.isSafeInteger(number) || number < 1 || !['open', 'closed'].includes(state)) return res.status(400).json({ error: 'Số đầu việc hoặc trạng thái không hợp lệ.' });
  try {
    const issue = await githubRequest('/issues/' + number, { method: 'PATCH', body: JSON.stringify({ state }) });
    return res.json({ number: issue.number, state: issue.state });
  } catch (error) {
    return res.status(error.status || 502).json({ error: 'Không thể cập nhật GitHub Issue. Kiểm tra quyền Issues của token.' });
  }
});

app.post('/api/admin/logout', (req, res) => {
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Yêu cầu không cùng nguồn với trang quản trị.' });
  clearCookie(res, COOKIE_NAME);
  return res.json({ ok: true });
});

app.use(express.static(path.join(__dirname, '..', 'dist'), { index: false, maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0 }));
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api/') && req.path !== '/healthz') return res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'));
  return next();
});
app.use((_req, res) => res.status(404).json({ error: 'Không tìm thấy đường dẫn.' }));

app.listen(PORT, '0.0.0.0', () => {
  console.log('Dashboard listening on port ' + PORT + '. Admin integrations: ' + (configurationMissing().length ? 'not configured' : 'configured') + '. Agent API: disabled.');
});

