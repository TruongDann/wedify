import type { GuideInput } from "../guides";

const plans = `
Mọi tài khoản bắt đầu với gói **Free**. Nâng cấp khi bạn cần nhiều thiệp, ảnh, khách mời hơn hoặc muốn bỏ logo Wedify trên thiệp.

## 1. So sánh các gói

| | Free | Basic | Premium |
|---|---|---|---|
| Giá | Miễn phí | 169.000đ | 269.000đ |
| Số thiệp | 1 | 5 | 10 |
| Lượt xem | 300 | 10.000 | 50.000 |
| Ảnh mỗi thiệp | 10 | 50 | 100 |
| Khách mời có link riêng | 10 mỗi thiệp | 100 mỗi thiệp | Không giới hạn |
| Lưu thiệp | 6 tháng | 24 tháng | 60 tháng |
| Bỏ logo Wedify, nhạc và font tuỳ chọn | Không | Có | Có |

Giá và hạn mức có thể thay đổi; con số mới nhất luôn ở trang [Bảng giá](/pricing). Gói đang dùng và mức đã dùng nằm ở [Gói dịch vụ của tôi](/dashboard/plan).

![Trang gói dịch vụ](/assets/images/guides/plan.webp)

## 2. Thanh toán

1. Ở trang Gói dịch vụ hoặc Bảng giá, bấm **Chọn gói Basic** hoặc **Chọn gói Premium**.
2. Quét mã VietQR bằng ứng dụng ngân hàng, hoặc chuyển khoản thủ công tới tài khoản hiện trên màn hình.
3. Giữ đúng **nội dung chuyển khoản** (mã bắt đầu bằng WDP). Hệ thống đối soát tự động và kích hoạt gói, thường trong vài phút; bạn nhận được thông báo khi xong.

Mỗi gói trả **một lần**, không tự gia hạn. Đơn chờ thanh toán được giữ 24 giờ.

> Đã chuyển khoản mà sau 30 phút gói chưa kích hoạt? Xem tab **Lịch sử** ở trang Gói dịch vụ, rồi [gửi yêu cầu hỗ trợ](/dashboard/support) kèm mã đơn. Chi tiết ở [Chính sách thanh toán](/legal/chinh-sach-thanh-toan).
`;

const addons = `
Không cần lên gói cao hơn, bạn mua thêm đúng phần đang thiếu. Phần mua thêm được giữ nguyên khi bạn đổi gói.

## 1. Các loại hạn mức

| Nhóm | Cộng thêm |
|---|---|
| Lượt xem | Lượt xem cho toàn bộ thiệp của tài khoản |
| Ảnh | Số ảnh tối đa mỗi thiệp |
| Thiệp | Số thiệp được tạo |
| Thời hạn | Số tháng cho gói trả phí đang còn hạn và các thiệp đã đăng |

## 2. Mua thêm

1. Mở [Mua thêm hạn mức](/dashboard/addons) trong menu, hoặc bấm **Mua thêm** ở trang Tổng quan / Gói dịch vụ.
2. Chọn mức trong từng nhóm. Nhãn **Phổ biến** và **Tiết kiệm** giúp bạn chọn nhanh.
3. Bấm nút mua và chuyển khoản qua mã VietQR như khi mua gói. Nội dung chuyển khoản bắt đầu bằng WDS.

![Trang mua thêm hạn mức](/assets/images/guides/addons.webp)

Hạn mức mới được cộng ngay khi thanh toán được xác nhận. Lịch sử mua nằm ở tab **Lịch sử** trong trang Gói dịch vụ.
`;

const notificationsSupport = `
## 1. Thông báo

Chuông trên thanh trên hiện số thông báo chưa đọc. Bạn được báo khi:

- Khách gửi lời chúc, xác nhận tham dự hoặc tặng quà.
- Thanh toán gói, mua thêm hạn mức hoặc nạp tim thành công.
- Yêu cầu rút tiền đổi trạng thái.
- Đội hỗ trợ trả lời yêu cầu của bạn.

Bấm chuông để xem các thông báo mới nhất, bấm một thông báo để tới đúng chỗ. Toàn bộ lịch sử nằm ở [Hoạt động](/dashboard/activities): chia theo ngày, lọc theo loại hoặc chỉ xem chưa đọc, đánh dấu đã đọc tất cả.

![Trang hoạt động](/assets/images/guides/activities.webp)

## 2. Gửi yêu cầu hỗ trợ

Gặp khó khi thiết kế, gửi thiệp hay thanh toán? Mở [Yêu cầu hỗ trợ](/dashboard/support):

1. Bấm **Tạo yêu cầu**, chọn chủ đề, viết tiêu đề và mô tả vấn đề.
2. Chọn thiệp liên quan (nếu có) và đính kèm tối đa 3 ảnh chụp màn hình để đội hỗ trợ hiểu nhanh hơn.
3. Theo dõi trạng thái **Chờ hỗ trợ**, **Đã trả lời**, **Đã đóng**. Câu trả lời hiện ngay trong hội thoại và báo qua chuông thông báo.

Nhắn tiếp vào một yêu cầu đã đóng sẽ mở lại yêu cầu đó. Bạn có tối đa 10 yêu cầu chưa đóng cùng lúc.

![Trang yêu cầu hỗ trợ](/assets/images/guides/support.webp)

> Có ý tưởng làm Wedify tốt hơn? Gửi ở [Góp ý](/dashboard/feedback). Mọi góp ý đều được đọc.
`;

const guides: GuideInput[] = [
  {
    slug: "nang-cap-goi",
    title: "Chọn gói và thanh toán",
    summary: "So sánh Free, Basic, Premium và thanh toán bằng chuyển khoản qua mã VietQR.",
    updatedAt: "2026-12-18",
    body: plans,
  },
  {
    slug: "mua-them-han-muc",
    title: "Mua thêm lượt xem, ảnh, thiệp và thời hạn",
    navTitle: "Mua thêm hạn mức",
    summary: "Mua đúng phần hạn mức đang thiếu mà không cần lên gói cao hơn.",
    updatedAt: "2026-12-18",
    body: addons,
  },
  {
    slug: "thong-bao-va-ho-tro",
    title: "Thông báo, hoạt động và yêu cầu hỗ trợ",
    navTitle: "Thông báo và hỗ trợ",
    summary: "Theo dõi mọi phản hồi của khách qua chuông thông báo và gửi yêu cầu khi cần giúp.",
    updatedAt: "2026-12-18",
    body: notificationsSupport,
  },
];

export default guides;
