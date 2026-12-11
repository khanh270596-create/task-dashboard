import React, { useEffect, useState } from 'react';

const API = '/api';

function Brand() {
  return <a className="brand" href="/status" aria-label="Tra Cứu Cửa Hàng, trang trạng thái"><span className="brand-mark">TC</span><span><strong>Tra Cứu Cửa Hàng</strong><small>Không gian dự án</small></span></a>;
}

function Icon({ name }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
    arrow: <><path d="M7 17 17 7M8 7h9v9"/></>,
    refresh: <><path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function PublicStatus() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');
  const [refreshed, setRefreshed] = useState(0);
  useEffect(() => {
    let active = true;
    fetch(API + '/status', { headers: { Accept: 'application/json' } })
      .then((response) => { if (!response.ok) throw new Error('Không tải được trạng thái dự án.'); return response.json(); })
      .then((data) => { if (active) { setStatus(data); setError(''); } })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [refreshed]);

  return <div className="shell">
    <aside className="sidebar"><Brand/><div className="sidebar-caption">DỰ ÁN</div><a className="nav-link active" href="/status"><Icon name="home"/>Tổng quan</a><a className="nav-link" href="/admin"><Icon name="shield"/>Bảng điều khiển</a><div className="sidebar-bottom"><div className="privacy-mini"><span className="privacy-icon"><Icon name="lock"/></span><div><b>Quyền riêng tư</b><small>Trang này chỉ hiển thị tiến độ đã duyệt.</small></div></div><span className="sidebar-version">Bản xem trạng thái · v1</span></div></aside>
    <main className="main-area"><header className="topbar"><span className="breadcrumbs">Dự án <span>/</span> Tổng quan</span><a className="admin-link" href="/admin">Dành cho quản trị <Icon name="arrow"/></a></header><div className="content-wrap">
      <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> KHÔNG GIAN DỰ ÁN</div><h1>Tra Cứu Cửa Hàng</h1><p className="lead">Theo dõi quá trình xây dựng plugin và bảng điều khiển.</p></div><button className="refresh-button" onClick={() => setRefreshed((n) => n + 1)}><Icon name="refresh"/> Làm mới</button></section>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {!status && !error && <div className="loading-card">Đang tải trạng thái dự án…</div>}
      {status && <>
        <section className="status-hero"><div className="status-hero-copy"><span className="status-pill"><span/>{status.phase}</span><h2>{status.headline}</h2><p>{status.summary}</p></div><div className="hero-art" aria-hidden="true"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-pin"><span>✓</span></div><div className="hero-dots">···</div></div><div className="hero-bottom"><span><Icon name="clock"/> Cập nhật {status.updatedLabel}</span><span className="hero-separator"/><span>{status.progressLabel}</span></div></section>
        <section className="section-block"><div className="section-heading"><div><h2>Các chặng triển khai</h2><p>Các mốc chính của bản đầu tiên</p></div><span className="small-count">{status.milestones.filter((m) => m.done).length}/{status.milestones.length} hoàn tất</span></div><div className="milestone-list">{status.milestones.map((item, index) => <article className={'milestone ' + (item.done ? 'done' : item.current ? 'current' : '')} key={item.title}><div className="milestone-marker">{item.done ? <Icon name="check"/> : <span>{String(index + 1).padStart(2, '0')}</span>}</div><div className="milestone-copy"><div className="milestone-title-row"><h3>{item.title}</h3><span className={'milestone-tag ' + (item.done ? 'tag-done' : item.current ? 'tag-current' : '')}>{item.done ? 'Hoàn tất' : item.current ? 'Đang thực hiện' : 'Sắp tới'}</span></div><p>{item.description}</p></div></article>)}</div></section>
        <section className="section-block guardrail-block"><div className="section-heading"><div><h2>Nguyên tắc vận hành</h2><p>Những cài đặt giúp bạn kiểm soát dự án</p></div></div><div className="guardrail-grid">{status.guardrails.map((item) => <article className="guardrail-card" key={item.title}><span className={'guardrail-icon ' + item.kind}><Icon name={item.icon}/></span><div><h3>{item.title}</h3><p>{item.description}</p><span className="guardrail-state">{item.state}</span></div></article>)}</div></section>
        <footer className="footer-note"><span>Chỉ hiển thị tóm tắt tiến độ được duyệt.</span><a href="/admin">Mở khu vực quản trị <Icon name="arrow"/></a></footer>
      </>}
    </div></main>
  </div>;
}

function AdminDashboard() {
  const [session, setSession] = useState({ loading: true, authenticated: false, ready: false });
  const [issues, setIssues] = useState([]);
  const [issueState, setIssueState] = useState('loading');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const authResult = new URLSearchParams(window.location.search).get('auth');
  const authError = authResult === 'not-allowed'
    ? 'Tài khoản GitHub này chưa có trong danh sách quản trị được phép.'
    : authResult === 'failed'
      ? 'Đăng nhập GitHub chưa hoàn tất. Hãy thử lại hoặc kiểm tra cấu hình OAuth.'
      : '';
  const refreshSession = async () => {
    try {
      const response = await fetch(API + '/admin/session', { cache: 'no-store' });
      const data = await response.json();
      setSession({ loading: false, authenticated: response.ok && data.authenticated, ready: Boolean(data.ready), login: data.login || '', missing: data.missing || [], repo: data.repo || '' });
      return response.ok && data.authenticated;
    } catch {
      setSession({ loading: false, authenticated: false, ready: false, missing: ['Máy chủ chưa chạy'] });
      return false;
    }
  };
  const refreshIssues = async () => {
    setIssueState('loading');
    try {
      const response = await fetch(API + '/admin/issues', { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Không thể đọc danh sách GitHub Issues.');
      setIssues(data.issues || []); setIssueState('ready');
    } catch (error) { setIssueState(error.message || 'Không thể tải công việc.'); }
  };
  useEffect(() => { refreshSession().then((authenticated) => { if (authenticated) refreshIssues(); }); }, []);
  const createIssue = async (event) => {
    event.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true); setMessage('');
    try {
      const response = await fetch(API + '/admin/issues', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: title.trim(), body: body.trim() }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Không thể tạo GitHub Issue.');
      setTitle(''); setBody(''); setMessage('Đã thêm đầu việc vào GitHub Issues.'); await refreshIssues();
    } catch (error) { setMessage(error.message); }
    finally { setSaving(false); }
  };
  const changeIssueState = async (issue) => {
    setMessage('');
    try {
      const response = await fetch(API + '/admin/issues/' + issue.number, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ state: issue.state === 'open' ? 'closed' : 'open' }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Không cập nhật được đầu việc.');
      await refreshIssues();
    } catch (error) { setMessage(error.message); }
  };
  const signOut = async () => { await fetch(API + '/admin/logout', { method: 'POST' }); setSession((current) => ({ ...current, authenticated: false, login: '' })); setIssues([]); };
  return <div className="shell">
    <aside className="sidebar"><Brand/><div className="sidebar-caption">DỰ ÁN</div><a className="nav-link" href="/status"><Icon name="home"/>Tổng quan</a><a className="nav-link active" href="/admin"><Icon name="shield"/>Bảng điều khiển</a><div className="sidebar-bottom"><div className="privacy-mini"><span className="privacy-icon"><Icon name="lock"/></span><div><b>Khu vực giới hạn</b><small>Chỉ tài khoản GitHub được cho phép mới xem được dữ liệu.</small></div></div><span className="sidebar-version">Quản trị · riêng tư</span></div></aside>
    <main className="main-area"><header className="topbar"><span className="breadcrumbs">Dự án <span>/</span> Bảng điều khiển</span><a className="admin-link" href="/status">Trang trạng thái <Icon name="arrow"/></a></header><div className="content-wrap admin-content">
      <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> KHU VỰC QUẢN TRỊ</div><h1>Bảng điều khiển</h1><p className="lead">Theo dõi GitHub Issues và các cổng phê duyệt.</p></div>{session.authenticated && <button className="quiet-button" onClick={signOut}>Đăng xuất · @{session.login}</button>}</section>
      {session.loading && <div className="loading-card">Đang kiểm tra quyền truy cập…</div>}
      {!session.authenticated && authError && <div className="notice notice-error" role="alert">{authError}</div>}
      {!session.loading && !session.authenticated && <section className="access-card"><span className="access-lock"><Icon name="lock"/></span><h2>Đăng nhập để tiếp tục</h2><p>Khu vực này chỉ hiển thị cho tài khoản GitHub có trong danh sách quản trị được cấu hình trên máy chủ. Dữ liệu công việc không được gửi đến trang trạng thái công khai.</p>{session.ready ? <a className="primary-button" href="/auth/github">Tiếp tục bằng GitHub <Icon name="arrow"/></a> : <div className="setup-callout"><strong>Chưa cấu hình quyền đăng nhập.</strong><span>Hoàn tất các mục kết nối trong hướng dẫn triển khai, sau đó khởi động lại dịch vụ.</span><span className="missing-items">{session.missing?.join(' · ') || 'Thiếu cấu hình máy chủ'}</span></div>}<a className="text-link" href="/status">Quay lại trang trạng thái</a></section>}
      {session.authenticated && <>
        <section className="admin-banner"><span className="admin-banner-icon"><Icon name="check"/></span><div><strong>Đã xác thực với GitHub</strong><span>Đang quản lý đầu việc trong {session.repo || 'kho GitHub đã cấu hình'}.</span></div><a className="pr-link" href={'https://github.com/' + (session.repo || '') + '/pulls'} target="_blank" rel="noreferrer">Xem PR <Icon name="arrow"/></a><span className="private-label"><Icon name="lock"/> Chỉ quản trị</span></section>
        <section className="section-block admin-grid-block"><div className="section-heading"><div><h2>Đầu việc GitHub</h2><p>GitHub Issues là nguồn dữ liệu chính thức của công việc.</p></div><button className="refresh-button" onClick={refreshIssues}><Icon name="refresh"/> Tải lại</button></div>
          {message && <div className={'notice ' + (message.startsWith('Đã') ? 'notice-success' : 'notice-error')} role="status">{message}</div>}
          {issueState === 'loading' && <div className="loading-card">Đang đọc GitHub Issues…</div>}
          {issueState !== 'loading' && issueState !== 'ready' && <div className="notice notice-error">{issueState}<small>Kiểm tra quyền Issues của GitHub token trên máy chủ.</small></div>}
          {issueState === 'ready' && <div className="issue-list">{issues.length === 0 ? <div className="empty-state">Chưa có đầu việc mở. Tạo đầu việc đầu tiên bên dưới.</div> : issues.map((issue) => <article className="issue-row" key={issue.number}><span className={'issue-state ' + issue.state}><span/></span><div className="issue-main"><a href={issue.html_url} target="_blank" rel="noreferrer">{issue.title} <span className="issue-number">#{issue.number}</span></a><div className="issue-meta">Cập nhật {new Date(issue.updated_at).toLocaleDateString('vi-VN')}{issue.labels?.length > 0 && <span className="issue-labels">{issue.labels.map((label) => <span key={label.name}>{label.name}</span>)}</span>}</div></div><button className="issue-action" onClick={() => changeIssueState(issue)}>{issue.state === 'open' ? 'Đánh dấu xong' : 'Mở lại'}</button></article>)}</div>}
        </section>
        <section className="section-block create-issue-block"><div className="section-heading"><div><h2>Thêm đầu việc</h2><p>Tạo GitHub Issue mới, không tự chạy tác vụ ở nền.</p></div></div><form className="issue-form" onSubmit={createIssue}><label htmlFor="issue-title">Tiêu đề</label><input id="issue-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={180} required placeholder="Ví dụ: Hoàn tất cấu hình đăng nhập quản trị"/><label htmlFor="issue-body">Mô tả (không bắt buộc)</label><textarea id="issue-body" value={body} onChange={(event) => setBody(event.target.value)} maxLength={4000} rows={3} placeholder="Ghi mục tiêu và tiêu chí hoàn tất. Không đưa dữ liệu cửa hàng thật hoặc bí mật vào đây."/><button className="primary-button" type="submit" disabled={saving || !title.trim()}><Icon name="plus"/>{saving ? 'Đang lưu…' : 'Thêm vào GitHub Issues'}</button></form></section>
        <section className="section-block release-gate"><div><span className="eyebrow"><span className="eyebrow-dot"/> CỔNG PHÊ DUYỆT</span><h2>Agent và phát hành đang tắt</h2><p>Agent API chưa được tích hợp hoặc gọi trong phiên bản này. Plugin chỉ được cập nhật thủ công trong Plugin Creator sau khi xem xét PR. Bảng điều khiển không thể hợp nhất mã hay tự triển khai.</p></div><span className="paused-pill">Tắt trong v1</span></section>
      </>}
      <footer className="footer-note"><span>Trang quản trị không cung cấp quyền truy cập dữ liệu cửa hàng.</span><a href="/status">Trang trạng thái <Icon name="arrow"/></a></footer>
    </div></main>
  </div>;
}

export default function App() {
  return window.location.pathname.replace(/\/$/, '') === '/admin' ? <AdminDashboard/> : <PublicStatus/>;
}

