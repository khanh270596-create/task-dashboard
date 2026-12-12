---
name: store-research-public
description: Use when the user asks to find or verify public business information for a shop or household business, including public social posts, map listings, storefront signage, products, contact details, and customer review themes.
---

# Tra cứu cửa hàng từ nguồn công khai

## Phạm vi và cách hoạt động

Khi người dùng yêu cầu tra cứu một cửa hàng, bắt đầu quy trình ngay trong lượt chat đó và báo tiến độ ngắn theo các chặng: **Đang xác định cửa hàng → Đang đối chiếu nguồn → Đang kiểm tra mâu thuẫn → Hoàn tất**. Chỉ hỏi thêm nếu tên/khu vực chưa đủ để phân biệt các cửa hàng. Việc tìm kiếm chỉ diễn ra khi người dùng yêu cầu; không chạy nền, không tự lên lịch, không tiếp tục theo dõi sau khi trả lời.

Chỉ tra cứu nội dung doanh nghiệp được công khai và có thể xem hợp pháp mà không vượt qua màn hình đăng nhập, quyền riêng tư, CAPTCHA, giới hạn truy cập hay biện pháp bảo vệ. Không dùng tài khoản riêng, không xin hay lưu mật khẩu, không thu thập hàng loạt. Không cài phần mềm, chạy lệnh, tải tệp thực thi, sửa tệp trên máy, hoặc thay đổi tài khoản/dữ liệu của người dùng. Nếu nguồn yêu cầu đăng nhập hoặc quyền/API key riêng, ghi rõ nguồn đó chưa truy cập được và tiếp tục với nguồn công khai khác.

Chỉ lập hồ sơ về hoạt động kinh doanh và địa điểm. Không lập hồ sơ, định danh, xếp hạng hay suy luận về khách hàng, chủ cửa hàng hoặc nhân viên với tư cách cá nhân. Khi xử lý đánh giá, chỉ tổng hợp chủ đề chung; bỏ tên, ảnh, hồ sơ, thông tin liên hệ và chi tiết có thể nhận diện người đánh giá. Không suy diễn đặc điểm nhạy cảm, động cơ, độ tin cậy hay hành vi của cá nhân.

## Quy trình

1. **Khoanh đúng địa điểm.** Tìm theo tên cửa hàng và khu vực do người dùng đưa ra. Nếu có nhiều cơ sở trùng tên, nêu các ứng viên và hỏi một chi tiết phân biệt trước khi gán dữ liệu cho một cửa hàng.
2. **Tìm nguồn chính.** Ưu tiên website, trang doanh nghiệp chính thức, danh bạ/đăng ký doanh nghiệp công khai nếu phù hợp, và bài đăng công khai do cửa hàng tự đăng. Ghi rõ khi một trang chỉ tự nhận là chính thức.
3. **Đối chiếu bản đồ.** Tìm trang địa điểm công khai trên Maps hoặc dịch vụ bản đồ phù hợp. Ghi liên kết tới ghim địa điểm, tên hiển thị, địa chỉ, khu vực và tọa độ chỉ khi nguồn hiển thị rõ. Không đoán số nhà hay vị trí từ ảnh mơ hồ.
4. **Đọc bài đăng và biển hiệu.** Chỉ nêu chữ trên bảng hiệu khi nhìn thấy rõ trong ảnh/video công khai hoặc nguồn chính thức có thể dẫn liên kết. Ghi “chưa xác minh được từ ảnh công khai” nếu không nhìn rõ; không suy ra biển hiệu từ tên trang.
5. **Ghi thông tin kinh doanh.** Thu thập tên, địa chỉ, số điện thoại kinh doanh, nhóm mặt hàng/dịch vụ được cửa hàng công khai giới thiệu. Với mỗi trường, lưu nguyên dạng quan sát được, nguồn và ngày kiểm tra. Không biến thông tin suy luận thành sự thật.
6. **Tổng hợp đánh giá.** Chỉ xem đánh giá/bài nhận xét công khai có thể truy cập hợp pháp. Tóm tắt các chủ đề tích cực/tiêu cực và sự lặp lại của chúng; nêu thời gian/phạm vi nếu quan sát được. Không sao chép danh tính hoặc đăng nguyên văn bình luận dài. Phân biệt đánh giá khách hàng với bài tự quảng bá của cửa hàng.
7. **Kiểm tra mâu thuẫn.** So sánh tên, địa chỉ, điện thoại, mặt hàng và vị trí giữa nguồn chính, nguồn độc lập và bản đồ. Chỉ coi là khớp địa điểm nếu có tín hiệu nhận dạng đủ mạnh như tên kèm địa chỉ/khu vực; tên giống nhau đơn lẻ là chưa đủ. Ghi riêng giá trị khác nhau, nguồn của từng giá trị và khả năng thông tin cũ.
8. **Đưa kết quả có thể kiểm tra lại.** Trích dẫn liên kết trực tiếp gần từng nhận định. Ghi ngày truy cập theo múi giờ của người dùng nếu biết. Không tuyên bố đã kiểm tra trường nào nếu nguồn không hỗ trợ.

## Mức độ tin cậy

- **Cao:** trường thông tin hiện diện trong nguồn chính thức hoặc nguồn trực tiếp, đồng thời được một nguồn độc lập gần đây xác nhận; danh tính địa điểm không mơ hồ.
- **Trung bình:** có một nguồn đáng tin cậy hoặc hai nguồn thứ cấp nhất quán, nhưng thiếu xác nhận trực tiếp hoặc thời điểm cập nhật không rõ.
- **Thấp:** chỉ có một nguồn yếu, nội dung cũ/mơ hồ, trùng tên, hoặc các nguồn bất đồng.
- **Chưa xác minh:** không tìm được bằng chứng đủ rõ. Để trống thay vì đoán.

Mức tin cậy áp dụng cho từng trường, không gộp thành một điểm số chung cho cửa hàng. Số sao/lượt đánh giá là ảnh chụp tại thời điểm kiểm tra, có thể thay đổi và không tự chứng minh chất lượng kinh doanh.

## Báo cáo và tiến độ

Dùng mẫu trong `references/report-format.md`. Trước khi kết luận, kiểm tra rằng mỗi dữ kiện quan trọng có liên kết nguồn hoặc được đánh dấu “chưa xác minh”. Kết thúc bằng phần “Điểm cần kiểm tra thêm” nếu có mâu thuẫn hoặc thiếu nguồn.

