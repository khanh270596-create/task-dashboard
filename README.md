# Tra Cứu Cửa Hàng — không gian dự án

Dashboard theo dõi dự án plugin Tra Cứu Cửa Hàng, dùng GitHub Issues làm nguồn công việc chính.

## Hai khu vực

- /status: trang công khai chỉ hiển thị tiến độ khái quát đã duyệt từ data/public-status.json. Không tải Issues, bình luận, mã nguồn hay thông tin cửa hàng.
- /admin: khu vực quản trị yêu cầu đăng nhập GitHub OAuth và tài khoản nằm trong GITHUB_ADMIN_LOGINS. Sau đăng nhập, có thể xem, tạo và đóng/mở GitHub Issues qua API phía máy chủ.

Agent API, tự hợp nhất mã và tự phát hành plugin đều tắt trong v1. Không có khóa OpenAI trong ứng dụng. Plugin chỉ được cập nhật thủ công trong Plugin Creator sau khi người dùng xem xét PR.

## Chạy trên máy cá nhân

Yêu cầu Node.js 20 trở lên.

    npm ci
    npm run dev:api

Mở một terminal thứ hai và chạy:

    npm run dev

Giao diện chạy ở http://localhost:3000; máy chủ API phát triển chạy ở cổng 3001. Để đăng nhập OAuth trên máy cá nhân, dùng một OAuth App riêng với callback URL http://localhost:3000/auth/github/callback. Cấu hình trong .env cục bộ.

Để chạy bản dựng như trên Render, sao chép .env.example thành .env, điền cấu hình GitHub rồi chạy:

    npm run build
    npm start

Không đưa .env, OAuth secret, GitHub token hay session secret vào GitHub. Xem hướng dẫn chi tiết trong docs/deployment-and-permissions.md.

## Cấu hình GitHub Issues

Máy chủ cần một fine-grained personal access token chỉ giới hạn ở kho này, với quyền Issues: Read and write và Metadata: Read-only. OAuth chỉ dùng để xác minh người đăng nhập; quyền thực hiện các thao tác Issue luôn nằm phía máy chủ. Mỗi lần ghi đều yêu cầu cùng nguồn trang, và danh sách tài khoản quản trị phải được cấu hình rõ ràng.

Không dùng quyền tài khoản rộng hoặc token có quyền quản trị kho. Bảng điều khiển không thể xem hay hợp nhất PR.

## Render

render.yaml mô tả một dịch vụ web gói miễn phí, kiểm tra tình trạng tại /healthz và tắt tự triển khai. Chưa có dịch vụ nào được triển khai bởi mã trong kho này. Hãy cấu hình secrets, xác nhận URL callback và triển khai thủ công sau khi xem xét PR.

## Mã nguồn plugin

Thư mục plugin-source chứa manifest và hướng dẫn plugin đã loại bỏ metadata tác giả riêng tư. Mã nguồn này được đóng gói trong PR để xem xét; đây chưa phải bản cập nhật đã phát hành trong ChatGPT.

## Hướng dẫn quyền và triển khai

Xem docs/deployment-and-permissions.md trước khi kết nối tài khoản hoặc đưa dịch vụ lên mạng.

