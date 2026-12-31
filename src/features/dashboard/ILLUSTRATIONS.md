# Ảnh minh hoạ dashboard

Phong cách theo `public/assets/images/widgets/*` và `blocks/*`: 3D clay render bóng mịn, xanh cobalt (#3B4CE0)
+ tím lavender + trắng kem, nền trong suốt, góc nhìn 3/4, ánh sáng mềm, vuông 1024×1024, xuất `.webp`.
Lưu vào `public/assets/images/dashboard/<tên>.webp` (512×512, đã cắt viền). Tạo bằng ChatGPT (project Đan).
Dùng qua `<Illustration name="…" />` hoặc `<EmptyState illustration="…" />` trong `src/features/dashboard/ui`.
Ngoài `EmptyState`, `ErrorState` tự hiện `error-offline` và `StatCard` nhận prop `illustration`.

| # | Tên file | Nội dung | Dùng ở |
|---|---|---|---|
| 1 | `empty-invitations` | Phong bì mở hé, tấm thiệp nhô ra, trái tim nhỏ | Thiệp online – chưa có thiệp; ngăn chi tiết thiệp và trang Khách mời khi chưa có khách |
| 2 | `empty-wishes` | Hai bong bóng chat chồng nhau, trái tim ở giữa | Lời chúc – trống |
| 3 | `empty-gifts` | Hộp quà mở nắp, bên trong trống, vài lấp lánh | Quà tặng – trống |
| 4 | `empty-rsvp` | Tờ lịch có dấu tích lớn | Tham dự – trống |
| 5 | `empty-favorites` | Trái tim lớn gắn dải bookmark | Mẫu yêu thích – trống |
| 6 | `empty-feedback` | Bóng đèn ý tưởng cạnh bong bóng chat | Góp ý – trống |
| 7 | `empty-history` | Hoá đơn / biên lai cuộn | Lịch sử gói, lịch sử rút tiền |
| 8 | `empty-search` | Kính lúp | Không có kết quả lọc / tìm |
| 9 | `empty-notifications` | Chuông thông báo | Thanh trên – chưa có thông báo |
| 10 | `error-offline` | Đám mây với phích cắm rời | `ErrorState` (mọi trang) |
| 11 | `upgrade-premium` | Viên kim cương trên vương miện nhỏ | Thẻ nâng cấp, trang Gói |
| 12 | `wallet` | Ví mở có tiền và trái tim | Ví – thẻ số dư |
| 13 | `hearts-exchange` | Trái tim và đồng xu với mũi tên đổi | Ví – thẻ đổi tim |
| 14 | `security` | Khiên có ổ khoá | Hồ sơ – mật khẩu, danh sách thiết bị trống |
| 15 | `welcome-rings` | Cặp nhẫn cưới trong hộp nhung | Tổng quan – khung "Bắt đầu với lời mời đầu tiên" |
| 16 | `template-library` | Xấp thiệp mẫu xếp chồng với cây bút | Mẫu thiết kế – mục không có mẫu |
| 17 | `invitation-unavailable` | Phong bì đóng có dấu sáp, ổ khoá và đồng hồ cát | Trang thiệp công khai – thiệp chưa công bố / hết hạn |
| 18 | `scan-phone` | Điện thoại hiển thị thiệp cạnh ô mã QR | Trang thiệp công khai – tab "Xem trên điện thoại" |
| 19 | `addon-views` | Con mắt trong bong bóng, mũi tên lên và lấp lánh | Mua thêm hạn mức – nhóm Lượt xem |
| 20 | `addon-images` | Xấp khung ảnh xoè ra, huy hiệu dấu cộng | Mua thêm hạn mức – nhóm Ảnh |
| 21 | `addon-invitations` | Hai phong bì thiệp, dấu sáp trái tim, huy hiệu dấu cộng | Mua thêm hạn mức – nhóm Thiệp |
| 22 | `addon-months` | Lịch để bàn có trái tim cạnh đồng hồ cát, huy hiệu dấu cộng | Mua thêm hạn mức – nhóm Thời hạn |
| 23 | `empty-support` | Phao cứu sinh, tai nghe hỗ trợ và bong bóng chat dấu hỏi | Hỗ trợ – chưa có yêu cầu |
| 24 | `video-engagement` | TV nhỏ chiếu hoa sen, cành đào, huy hiệu nút phát | Video dạm ngõ – trống, trang giới thiệu, trang chủ |
| 25 | `led-screen` | Sân khấu có màn LED sao rơi, đèn chiếu hai bên | Màn hình LED – trống, trang giới thiệu, trang chủ |
| 26 | `invitation-placeholder` | Tấm thiệp gấp màu kem, trái tim tím ở bìa | `InvitationThumb` – thiệp chưa có ảnh bìa |
