# Cấu hình quyền và triển khai

Tài liệu này dành cho người sở hữu kho GitHub và dịch vụ Render. Người dưới 18 tuổi cần nhờ phụ huynh/người giám hộ quản lý việc tạo ứng dụng, quyền truy cập và bất kỳ dịch vụ tính phí nào. Không gửi secret, mã xác thực hoặc token qua chat.

## 1. Cấp quyền GitHub cho đầu việc

Dashboard dùng GitHub Issues làm nguồn công việc. Tài khoản triển khai cần tạo một fine-grained personal access token chỉ có quyền ở kho khanh270596-create/task-dashboard:

1. Trong GitHub, mở Settings → Developer settings → Personal access tokens → Fine-grained tokens.
2. Chỉ chọn kho task-dashboard.
3. Cấp Metadata: Read-only và Issues: Read and write. Không cấp quyền Administration, Contents hoặc Pull requests.
4. Chọn thời hạn ngắn phù hợp và lưu token vào Render Environment hoặc file .env cục bộ chưa được theo dõi bởi Git.
5. Trong GITHUB_ADMIN_LOGINS, điền GitHub username được phép quản trị. Có thể phân cách nhiều username bằng dấu phẩy.

Token fine-grained này chỉ phục vụ API Issues phía máy chủ. Ứng dụng không gửi token xuống trình duyệt. Để thu hồi quyền, xóa hoặc thu hẹp token trong GitHub.

## 2. Đăng nhập GitHub OAuth

Tạo một OAuth App riêng cho dashboard trong GitHub Developer settings. Đặt Homepage URL bằng URL Render của dashboard. Đặt Authorization callback URL chính xác là:

    https://TEN-DICH-VU.onrender.com/auth/github/callback

Khi phát triển trên máy cá nhân, dùng một OAuth App riêng với Homepage URL http://localhost:3000 và callback http://localhost:3000/auth/github/callback.

Lưu Client ID và Client secret vào các biến môi trường GITHUB_CLIENT_ID và GITHUB_CLIENT_SECRET. Dùng đúng callback URL đó trong GITHUB_CALLBACK_URL và URL gốc dịch vụ trong PUBLIC_BASE_URL. Chỉ yêu cầu phạm vi đọc username công khai; OAuth token chỉ dùng một lần để xác minh tài khoản, không được lưu vào phiên trình duyệt.

Máy chủ kiểm tra tài khoản đã đăng nhập có nằm trong GITHUB_ADMIN_LOGINS hay không. Phiên ký điện tử hết hạn sau 8 giờ, cookie chỉ đọc từ máy chủ, HttpOnly và Secure trên HTTPS. Các thao tác tạo/đóng Issue còn kiểm tra cùng nguồn trang.

## 3. Chuẩn bị dịch vụ Render

Chỉ người sở hữu tài khoản Render mới kết nối repo công khai này. Sau khi PR được hợp nhất, mở Blueprint từ repo task-dashboard và dùng render.yaml. Blueprint tạo dịch vụ Web gói free, tắt auto deploy và chỉ tạo biến SESSION_SECRET ngẫu nhiên. Lần triển khai đầu chỉ phục vụ trang trạng thái công khai; khu vực quản trị chưa hoạt động.

Mình để các biến OAuth và GitHub token ngoài Blueprint để bạn nhập sau khi Render cấp URL thật cho dịch vụ. Render chỉ hỏi giá trị sync: false ở lần tạo Blueprint đầu; các biến bị bỏ khỏi Blueprint được giữ nguyên trong cấu hình dịch vụ khi đồng bộ sau. Xem [tài liệu biến môi trường hiện hành của Render](https://render.com/docs/configure-environment-variables#sync-false).

Sau khi lần triển khai đầu tạo ra URL HTTPS, tạo GitHub OAuth App với Homepage URL bằng URL đó và callback URL theo mẫu:

    https://TEN-DICH-VU.onrender.com/auth/github/callback

Sau đó mở Render → dịch vụ → Environment, thêm các biến sau, lưu thay đổi và chọn triển khai thủ công:

- PUBLIC_BASE_URL: địa chỉ HTTPS thật của dịch vụ, không có dấu / cuối.
- GITHUB_CALLBACK_URL: URL callback ở bước OAuth.
- GITHUB_CLIENT_ID và GITHUB_CLIENT_SECRET: thông tin của OAuth App.
- GITHUB_ADMIN_LOGINS: các username quản trị đã được người sở hữu duyệt.
- GITHUB_ISSUES_TOKEN: fine-grained token giới hạn ở đúng kho.

SESSION_SECRET được Render tự tạo qua Blueprint; không cần nhập lại.

Render có thể tự tạo SESSION_SECRET theo Blueprint. Không ghi secret vào render.yaml, GitHub Issues, Notion hoặc mã frontend. Chỉ triển khai thủ công sau khi xem xét PR. Chế độ free có giới hạn vận hành và có thể tạm ngủ khi không hoạt động; người sở hữu cần kiểm tra điều kiện hiện hành trong Render trước khi đưa vào dùng.

## 4. Kiểm tra sau khi chủ tài khoản triển khai

1. Mở /status ở cửa sổ riêng tư: chỉ có tiến độ tóm tắt, không có Issues hay dữ liệu cửa hàng.
2. Mở /admin khi chưa đăng nhập: Issues không được trả về.
3. Đăng nhập bằng username có trong danh sách quản trị. Thử tạo một Issue thử nghiệm rồi đóng/mở lại.
4. Thử tài khoản GitHub không nằm trong danh sách; máy chủ phải từ chối.
5. Kiểm tra Render logs không ghi token, mã OAuth hoặc nội dung Issue.
6. Thu hồi token thử nghiệm sau khi kết thúc kiểm tra, nếu không cần giữ quyền.

## 5. Notion và theo dõi việc triển khai

Notion chỉ dùng làm trang riêng tư tổng quan dự án, quyết định, trạng thái và liên kết GitHub Issues/PR. Không có đồng bộ Notion tự động trong v1. Không đặt trang này trong các database mẫu trùng tên; giữ làm trang riêng. Chỉ chia sẻ trang Notion với người mà chủ sở hữu chủ động chọn.

GitHub Issues là nguồn đầu việc chính thức. Chỉ đưa trạng thái khái quát đã duyệt vào data/public-status.json. Không đưa tên cửa hàng, địa chỉ, số điện thoại, ảnh, bình luận, tên người đánh giá, ghi chú nghiên cứu, secret hoặc nội dung Issue lên trang công khai.

## 6. Agent và phát hành plugin

Agent API đang tắt trong v1: không có endpoint, không có khóa OpenAI và không có tác vụ nền. ChatGPT Plus/ChatGPT billing không tự cấp quyền hoặc ngân sách cho OpenAI API. Nếu sau này cân nhắc Agent API, chủ tài khoản và phụ huynh/người giám hộ cần xem xét riêng tài khoản API, ngân sách và quyền trước khi thay đổi mã.

Không có thao tác merge, deploy hoặc publish trong dashboard. Người dùng xem xét PR; sau khi chấp thuận, bản plugin riêng được cập nhật thủ công trong Plugin Creator. Xem lại file plugin-source trước khi đóng gói. Không sao chép plugin.json đã được backend bổ sung metadata tài khoản cá nhân.

