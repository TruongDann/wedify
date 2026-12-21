import type { GuideInput } from "../guides";

const rsvp = `
Khách xác nhận tham dự ngay trên thiệp, bạn xem tổng hợp ở một chỗ để đặt bàn và chuẩn bị tiệc.

## 1. Cho khách xác nhận

Thêm tiện ích **Xác nhận tham dự** (mục Tiện ích), hoặc khối **Xác nhận tham dự** trong nhóm Lời mời của Khối mẫu. Khách chọn có đến hay không, điền số người đi cùng (nếu bạn bật ô này trong bảng thuộc tính) rồi gửi.

- Khách mở bằng **link riêng**: phản hồi gắn với đúng khách trong danh sách của bạn.
- Khách mở bằng **đường dẫn chung**: khách tự điền tên, phản hồi vẫn được lưu và không tính vào số khách mời của gói.

## 2. Xem phản hồi

Mở [Xác nhận tham dự](/dashboard/rsvp) trong menu:

- Ô tổng hợp: số phản hồi, số khách xác nhận tham dự, **số người dự kiến** (gồm người đi cùng) và số thiệp có phản hồi.
- Danh sách theo từng thiệp: tham dự, không đến, chưa trả lời. Tìm thiệp, lọc thiệp có / chưa có phản hồi, sắp xếp theo số phản hồi.

![Trang xác nhận tham dự](/assets/images/guides/rsvp.webp)

Muốn xem chi tiết từng khách, mở thiệp trong [Thiệp của tôi](/dashboard/invitations), tab **Phản hồi**, hoặc tab **Khách mời** để lọc khách **Chưa phản hồi** và nhắc lại.

> Mỗi khi có khách xác nhận, chuông thông báo trên thanh trên báo cho bạn. Xem [Thông báo và hỗ trợ](/guides/thong-bao-va-ho-tro).
`;

const wishes = `
Khách gửi lời chúc qua nút **Gửi lời chúc** trên thanh nổi cuối thiệp. Lời chúc được lưu vào tài khoản của bạn và hiện trên thiệp cho khách khác cùng đọc.

## 1. Đọc lời chúc

Mở [Lời chúc](/dashboard/wishes) trong menu. Trang gom lời chúc của **tất cả thiệp**: người gửi, nội dung, thiệp, thời gian.

- Tìm theo nội dung hoặc tên người gửi.
- Lọc theo thiệp và khoảng thời gian, sắp xếp mới nhất / cũ nhất.

![Hộp lời chúc](/assets/images/guides/wishes.webp)

## 2. Ẩn lời chúc khỏi thiệp

Cột **Hiện trên thiệp** có công tắc cho từng lời chúc. Tắt đi để ẩn lời chúc không phù hợp khỏi thiệp; lời chúc vẫn nằm trong hộp của bạn và bật lại được bất cứ lúc nào. Ô **Đang ẩn** cho biết bạn đang ẩn bao nhiêu lời chúc.
`;

const gifts = `
Wedify có hai cách để khách gửi quà mừng qua thiệp. Bạn dùng một hoặc cả hai.

## 1. Chuyển khoản qua mã QR

Thêm tiện ích **QR mừng cưới** và điền tài khoản nhà gái / nhà trai (hoặc lấy từ [hồ sơ cưới](/guides/ho-so-cuoi)). Khách quét mã bằng ứng dụng ngân hàng và chuyển thẳng vào tài khoản của bạn.

> Tiền chuyển khoản đi thẳng vào tài khoản ngân hàng ghi trên thiệp, Wedify không giữ khoản này. Hãy kiểm tra kỹ số tài khoản trước khi xuất bản.

## 2. Quà bằng tim

Trên thiệp, khách bấm **Gửi quà mừng** → **Tặng quà bằng tim**, chọn một món quà và gửi kèm lời chúc. Khách nạp tim bằng chuyển khoản nếu chưa có. Tim khách tặng được cộng vào **ví Wedify** của bạn.

## 3. Theo dõi quà

Mở [Quà tặng](/dashboard/gifts) trong menu: số quà đã nhận, tổng giá trị (gồm chuyển khoản và quà tim), số thiệp có quà và danh sách quà gần đây.

![Trang quà tặng](/assets/images/guides/gifts.webp)

## 4. Đổi tim và rút tiền

Mở [Ví & rút tiền](/dashboard/wallet):

1. Ở ô **Tim nhận được từ quà tặng**, bấm **Đổi sang tiền**. 1 tim = 700đ, tiền được cộng vào số dư.
2. Ở ô **Yêu cầu rút tiền**, nhập số tiền (tối thiểu 50.000đ mỗi lần), ngân hàng, số tài khoản và tên chủ tài khoản, rồi gửi yêu cầu.
3. Yêu cầu hiện trong bảng lịch sử với trạng thái **Đang chờ duyệt**. Khi Wedify chuyển tiền xong, trạng thái đổi và bạn nhận thông báo.

![Ví và yêu cầu rút tiền](/assets/images/guides/wallet.webp)

Lưu sẵn tài khoản nhận tiền ở mục **Tài khoản ngân hàng** trong trang Quà tặng để lần sau không phải nhập lại.
`;

const guides: GuideInput[] = [
  {
    slug: "xac-nhan-tham-du",
    title: "Theo dõi khách xác nhận tham dự",
    navTitle: "Xác nhận tham dự",
    summary: "Cho khách xác nhận ngay trên thiệp và xem số người dự kiến theo từng thiệp.",
    updatedAt: "2026-12-18",
    body: rsvp,
  },
  {
    slug: "hop-loi-chuc",
    title: "Đọc và ẩn lời chúc",
    summary: "Xem lời chúc từ mọi thiệp ở một nơi, ẩn lời chúc không phù hợp khỏi thiệp.",
    updatedAt: "2026-12-18",
    body: wishes,
  },
  {
    slug: "qua-mung-cuoi",
    title: "Nhận quà mừng cưới và rút tiền",
    navTitle: "Quà mừng và rút tiền",
    summary: "Mừng cưới qua mã QR, quà bằng tim, đổi tim sang tiền và rút về ngân hàng.",
    updatedAt: "2026-12-18",
    body: gifts,
  },
];

export default guides;
