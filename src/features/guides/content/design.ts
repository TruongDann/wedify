import type { GuideInput } from "../guides";

const editorTour = `
Trình thiết kế có ba vùng: thanh công cụ bên trái để thêm nội dung, khung thiệp ở giữa, và bảng **Thuộc tính** bên phải để chỉnh phần tử đang chọn.

![Ba vùng của trình thiết kế](/assets/images/guides/editor-template.webp)

## 1. Thanh công cụ bên trái

| Mục | Dùng để |
|---|---|
| Văn bản | Thêm tiêu đề, đoạn chữ hoặc các kiểu chữ dựng sẵn |
| Hình ảnh | Tải ảnh lên (kéo tối đa 15 ảnh một lần) và chọn ảnh từ thư viện của bạn |
| Đồ họa | Hoạ tiết theo chủ đề: hoa cưới, trái tim, đường viền, đường phân cách, văn hoá Việt… |
| Nền | Đổi nền thiệp: ảnh, màu trơn, gradient hoặc video |
| Âm nhạc | Chọn nhạc nền từ thư viện hoặc tải nhạc của bạn |
| Tiện ích | Lịch, đếm ngược, bản đồ, xác nhận tham dự, QR mừng cưới… |
| Khối mẫu | Các phần dựng sẵn (ảnh bìa, hai bên gia đình, lịch trình…) thêm vào cuối thiệp |
| Mẫu | Đổi sang một mẫu thiệp khác |
| Hiệu ứng | Chuyển động khi cuộn, màn mở thiệp và hiệu ứng rơi |
| Lớp | Danh sách phần tử: chọn nhanh, kéo để đổi thứ tự trên dưới |

## 2. Chọn và chỉnh phần tử

- Bấm một phần tử để chọn; giữ **Shift** rồi bấm thêm để chọn nhiều. Kéo để di chuyển, kéo các góc để đổi kích thước.
- Thanh nhỏ phía trên phần tử có các nút căn chỉnh, đưa lên / xuống lớp, lật, nhân đôi và xoá. Khi chọn nhiều phần tử, bấm **Ctrl + G** để nhóm chúng lại và di chuyển cùng nhau.
- Bảng **Thuộc tính** bên phải đổi theo phần tử: font và màu cho chữ, bo góc và bộ lọc cho ảnh, nội dung cho tiện ích. Khi không chọn gì, bảng này là **Cài đặt thiệp**: tên thiệp, kích thước, nền, tự động cuộn.

## 3. Thanh bên cạnh khung thiệp

Cột nút tròn bên phải khung thiệp bật lưới và thước kẻ, mở danh sách lớp, sửa nhanh toàn bộ chữ, phóng to / thu nhỏ, đổi các màu đang dùng trên thiệp và xem danh sách phím tắt.

| Phím tắt | Việc |
|---|---|
| Ctrl + Z / Ctrl + Y | Hoàn tác / làm lại |
| Ctrl + C / Ctrl + V / Ctrl + D | Sao chép / dán / nhân đôi |
| Ctrl + G / Ctrl + Shift + G | Nhóm / bỏ nhóm |
| Mũi tên (giữ Shift) | Dịch 1px (10px) |
| Delete | Xoá phần tử đang chọn |
| Esc | Bỏ chọn, thoát xem trước |

> Bấm **Xem trước** ở thanh trên để xem thiệp đúng như khách sẽ thấy trên điện thoại, kể cả màn mở thiệp và nhạc nền.

## 4. Sửa trên điện thoại

Trên điện thoại, thanh công cụ nằm ở đáy màn hình. Mỗi mục mở thành một bảng trượt lên; chạm vào phần tử rồi chạm **Chỉnh sửa** để mở bảng thuộc tính.
`;

const textImagesMusic = `
## 1. Chữ

- Bấm đúp vào chữ trên thiệp để sửa nội dung.
- Thêm chữ mới ở mục **Văn bản**: tiêu đề, tiêu đề phụ, đoạn văn, hoặc một trong các kiểu chữ dựng sẵn như "Trân trọng kính mời", "Save the date".
- Bảng **Thuộc tính** đổi font, cỡ, màu, giãn dòng, giãn chữ và hiệu ứng chữ.

> Gõ {khách mời} vào chữ để mỗi khách thấy đúng tên mình khi mở link riêng. Xem [Gửi link riêng có tên từng khách](/guides/khach-moi-link-rieng).

## 2. Ảnh

1. Mở **Hình ảnh** → **Tải ảnh lên**, hoặc kéo tối đa 15 ảnh vào. Ảnh đã tải nằm trong **Thư viện ảnh**.
2. Bấm ảnh trong thư viện để thêm vào thiệp.
3. Muốn thay ảnh có sẵn trong mẫu, bấm vào ảnh rồi bấm **Đổi ảnh** và chọn ảnh trong máy: vị trí và khung ảnh được giữ nguyên. Mẫu có nhiều ảnh thì mở thanh **Thay ảnh nhanh** ở cuối khung thiệp để tới từng ảnh.

Chọn một ảnh rồi bấm **Xóa nền (AI)** trong bảng thuộc tính để tách người ra khỏi nền. Việc xoá nền chạy ngay trên trình duyệt của bạn, ảnh không bị gửi đi đâu, và bạn luôn khôi phục được ảnh gốc.

Số ảnh mỗi thiệp phụ thuộc gói: Free 10 ảnh, Basic 50, Premium 100. Cần thêm thì [mua thêm hạn mức](/guides/mua-them-han-muc).

## 3. Nhạc nền

1. Mở **Âm nhạc**. Tab **Thư viện nhạc** là các bài Wedify đã thêm, bấm **Dùng** để chọn. Khi thư viện chưa có bài nào, dùng nhạc của bạn như bước 2.
2. Muốn dùng bài riêng, mở tab **Nhạc của tôi** và tải file nhạc lên.
3. Trong bảng thuộc tính, chọn đoạn nhạc bắt đầu phát và kiểu **biểu tượng nhạc** hiện trên thiệp (khách bấm vào để bật / tắt nhạc).

> Trình duyệt chỉ cho phát nhạc sau khi khách chạm vào trang. Bật một [màn mở thiệp](/guides/khoi-mau-va-hieu-ung) để nhạc chạy ngay khi khách mở thiệp.
`;

const widgets = `
Tiện ích là những phần có tương tác trên thiệp: khách bấm được, thông tin tự cập nhật. Mở mục **Tiện ích** bên trái và bấm vào một tiện ích để thêm.

![Danh sách tiện ích](/assets/images/guides/editor-widgets.webp)

## 1. Thông tin sự kiện

| Tiện ích | Khách thấy |
|---|---|
| Lịch | Tờ lịch tháng cưới, khoanh ngày cưới |
| Đếm ngược | Số ngày, giờ, phút còn lại tới lễ cưới |
| Bản đồ | Bản đồ địa điểm và nút chỉ đường |
| Lời nhắc lịch | Nút thêm lễ cưới vào lịch điện thoại |
| Nút gọi | Nút gọi nhanh tới số điện thoại bạn nhập, vd. "Gọi cô dâu" |

Lịch, đếm ngược và bản đồ lấy ngày và địa điểm từ [hồ sơ cưới](/guides/ho-so-cuoi) nếu bạn đã nhập.

## 2. Dành cho khách mời

- **Xác nhận tham dự**: khách chọn có đến hay không và số người đi cùng. Phản hồi hiện ở trang [Xác nhận tham dự](/guides/xac-nhan-tham-du).
- **Tên khách mời tự động**: hiện tên và cách xưng hô của khách khi họ mở link riêng.
- **QR mừng cưới**: mã chuyển khoản tới tài khoản nhà gái / nhà trai, kèm nút sao chép số tài khoản.

## 3. Ảnh, video và hiệu ứng

- **Album ảnh**: lưới ảnh, khách bấm để xem lớn.
- **Trình chiếu ảnh**: ảnh tự chuyển trong một khung.
- **Video YouTube**: dán đường dẫn video của hai bạn.
- **Phong bì**: phong bì mở nắp khi khách cuộn tới, bên trong là ảnh. Đổi được màu giấy, lót và dấu sáp.
- **Hiệu ứng hạt**: hạt lấp lánh, cánh hoa bay lên hoặc rơi xuống trong một vùng của thiệp.

## 4. Chỉnh tiện ích

Chọn tiện ích trên thiệp để chỉnh nội dung và kiểu dáng trong bảng **Thuộc tính**: chọn mẫu hiển thị có sẵn, đổi màu, chữ, cỡ. Bấm **Xem trước** để thử như khách: bấm nút chỉ đường, gửi xác nhận, mở phong bì.
`;

const blocksEffects = `
## 1. Khối mẫu

Khối mẫu là các phần thiệp dựng sẵn, gồm chữ, ảnh và tiện ích đã sắp xếp đẹp. Mở **Khối mẫu** và bấm một khối để thêm vào **cuối thiệp**. Có 4 nhóm:

- **Ảnh**: ảnh bìa, cô dâu & chú rể, ảnh tràn viền, cuộn phim, album, trình chiếu, video, phong bì.
- **Thông tin**: hai bên gia đình, chuyện tình yêu, trang phục gợi ý, địa điểm, mừng cưới.
- **Lịch trình**: ngày cưới, chương trình lễ, lễ hai nhà, đếm ngược.
- **Lời mời**: lời mời, thư mời ghi tên từng khách, xác nhận tham dự, lời cảm ơn, lời kết.

Khi chèn vào một thiệp đã có nội dung, khối tự đổi màu chữ, màu nhấn và font theo thiệp. Chữ có mã hồ sơ cưới được điền ngay.

## 2. Hiệu ứng

Mở **Hiệu ứng** bên trái, có 3 loại:

- **Hiệu ứng động**: chuyển động của phần tử khi khách cuộn tới, áp cho từng phần tử hoặc cả thiệp một lần.
- **Hiệu ứng mở màn**: màn chào khách trước khi vào thiệp, ví dụ phong bì mở ra hoặc rèm kéo sang hai bên. Khách chạm để mở, đồng thời nhạc nền bắt đầu phát.
- **Hiệu ứng rơi**: cánh hoa, trái tim hoặc tuyết rơi nhẹ trên toàn thiệp.

> Dùng một hiệu ứng rơi và vài hiệu ứng động là đủ. Quá nhiều chuyển động làm thiệp chậm trên điện thoại cũ.

## 3. Video nền

Ở mục **Nền**, tab **Video**, bạn tải lên một video (MP4 hoặc WEBM, tối đa 30 MB) để làm nền đầu thiệp hoặc nền cả thiệp, và chỉnh độ rõ để chữ phía trên vẫn dễ đọc.
`;

const guides: GuideInput[] = [
  {
    slug: "lam-quen-trinh-thiet-ke",
    title: "Làm quen trình thiết kế",
    summary: "Các vùng của trình thiết kế, cách chọn và chỉnh phần tử, phím tắt hay dùng.",
    updatedAt: "2026-12-18",
    body: editorTour,
  },
  {
    slug: "chu-anh-va-nhac-nen",
    title: "Sửa chữ, thay ảnh và thêm nhạc nền",
    navTitle: "Chữ, ảnh và nhạc nền",
    summary: "Đổi nội dung chữ, tải ảnh và xoá nền ảnh, chọn hoặc tải nhạc nền.",
    updatedAt: "2026-12-18",
    body: textImagesMusic,
  },
  {
    slug: "tien-ich-tren-thiep",
    title: "Tiện ích: lịch, bản đồ, xác nhận tham dự, mừng cưới",
    navTitle: "Tiện ích trên thiệp",
    summary: "Thêm các phần có tương tác để khách xem đường, xác nhận tham dự và gửi quà ngay trên thiệp.",
    updatedAt: "2026-12-18",
    body: widgets,
  },
  {
    slug: "khoi-mau-va-hieu-ung",
    title: "Khối mẫu, màn mở thiệp và hiệu ứng",
    navTitle: "Khối mẫu và hiệu ứng",
    summary: "Thêm phần dựng sẵn vào thiệp và tạo chuyển động, màn chào khách, video nền.",
    updatedAt: "2026-12-18",
    body: blocksEffects,
  },
];

export default guides;
