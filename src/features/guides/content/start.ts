import type { GuideInput } from "../guides";

const firstInvitation = `
Chỉ cần một mẫu có sẵn, vài tấm ảnh và thông tin hai bên gia đình là bạn có một thiệp cưới online để gửi cho khách. Bài này đi qua toàn bộ quy trình, từ chọn mẫu tới lúc có đường dẫn thiệp.

## 1. Chọn mẫu thiệp

1. Mở [Mẫu thiệp](/templates). Lọc theo danh mục (Thiệp cưới, Đính hôn, Sinh nhật…), theo gói, hoặc gõ tên / mã mẫu vào ô tìm kiếm.
2. Bấm **Xem chi tiết** để xem mẫu trên khung điện thoại và danh sách những gì có trong mẫu: tiện ích, số vị trí ảnh, nhạc nền.
3. Ưng ý thì bấm **Dùng mẫu**. Trình thiết kế mở ra với toàn bộ nội dung của mẫu.

![Kho mẫu thiệp: lọc theo danh mục, gói và tìm theo mã mẫu](/assets/images/guides/templates.webp)

> Bấm biểu tượng trái tim trên thẻ mẫu để lưu vào **Mẫu yêu thích**. Danh sách này gắn với tài khoản nên mở trên máy khác vẫn còn.

## 2. Thay chữ, ảnh và thông tin

Mẫu thiệp của Wedify đã gắn sẵn các ô tên cô dâu chú rể, ngày giờ và địa điểm. Cách nhanh nhất là nhập [hồ sơ cưới](/guides/ho-so-cuoi) rồi bấm **Hồ sơ cưới** trên thanh trên của trình thiết kế: mọi ô này được điền cùng lúc.

Sau đó:

- Bấm đúp vào chữ trên thiệp để sửa.
- Bấm vào ảnh rồi bấm **Đổi ảnh** để thay bằng ảnh của bạn. Thanh **Thay ảnh nhanh** ở cuối khung thiệp đưa bạn tới từng ảnh của mẫu.
- Chọn nhạc nền ở mục **Âm nhạc** bên trái.

![Trình thiết kế với mẫu Kỷ vật ngà](/assets/images/guides/editor-template.webp)

## 3. Lưu và xuất bản

Trong lúc bạn sửa, bản nháp được lưu tự động **trên trình duyệt đang dùng** (góc trên hiện "Đã lưu nháp"). Để lưu vào tài khoản và có đường dẫn gửi khách:

1. Bấm **Xuất bản** → **Xuất bản lên Wedify…**.
2. Đặt tên thiệp và chọn ngày tổ chức.
3. Bấm **Xuất bản** để mở thiệp cho khách, hoặc **Chỉ lưu** nếu bạn muốn giữ ở dạng nháp và hoàn thiện sau.

Thiệp vừa lưu nằm ở [Thiệp của tôi](/dashboard/invitations). Từ đây bạn sao chép đường dẫn, tạo link riêng cho từng khách và theo dõi phản hồi. Xem tiếp [Xuất bản và chia sẻ thiệp](/guides/xuat-ban-thiep).

> Bạn cần đăng nhập để lưu thiệp vào tài khoản. Nếu chưa đăng nhập, Wedify chuyển bạn tới trang đăng nhập rồi đưa bạn trở lại đúng thiết kế đang làm.
`;

const weddingProfile = `
Hồ sơ cưới là nơi bạn nhập **một lần** tên hai bạn, tên bố mẹ, ngày cưới, các lễ và tài khoản mừng cưới. Trình thiết kế dùng hồ sơ này để điền vào thiệp, nên bạn không phải gõ lại ở từng thiệp hay từng chỗ trên một thiệp.

## 1. Nhập hồ sơ

Mở [Hồ sơ cưới](/dashboard/wedding-profile) trong menu tài khoản và điền:

- **Cô dâu & chú rể**: tên hai bạn và tên bố mẹ hai bên.
- **Ngày cưới**: dùng cho đếm ngược, lịch và các dòng ngày tháng trên thiệp.
- **Các lễ**: lễ vu quy, lễ thành hôn, tiệc cưới… theo đúng thứ tự trên thiệp, mỗi lễ có tên, thời gian, địa điểm và địa chỉ. Bấm **Thêm lễ** để thêm.
- **Tài khoản mừng cưới**: ngân hàng, số tài khoản và chủ tài khoản của nhà gái, nhà trai. Hộp mừng cưới (mã QR) trên thiệp lấy thông tin từ đây.

Bấm **Lưu hồ sơ** khi xong.

![Trang hồ sơ cưới](/assets/images/guides/wedding-profile.webp)

## 2. Điền hồ sơ vào thiệp

Trong trình thiết kế, bấm **Hồ sơ cưới** ở thanh trên. Các ô tên, ngày giờ, địa điểm, bản đồ và mã QR mừng cưới của mẫu được điền theo hồ sơ. Khi bạn sửa hồ sơ, chỉ cần bấm lại nút này để cập nhật thiệp.

## 3. Tự gõ mã vào chữ

Với chữ bạn tự thêm, gõ mã trong ngoặc nhọn để Wedify thay bằng thông tin trong hồ sơ:

| Mã | Điền thành |
|---|---|
| {cô dâu}, {chú rể} | Tên hai bạn |
| {bố cô dâu}, {mẹ chú rể}… | Tên bố mẹ hai bên |
| {ngày cưới} | Ngày cưới, dạng 20.10.2027 |
| {thứ}, {ngày}, {tháng}, {năm} | Từng phần của ngày cưới |
| {tên lễ 1}, {giờ lễ 1}, {địa điểm lễ 1}, {địa chỉ lễ 1} | Thông tin lễ thứ nhất; đổi số để lấy lễ khác |
| {stk cô dâu}, {ngân hàng chú rể}… | Tài khoản mừng cưới |

> Viết hoa mã thì chữ điền vào cũng viết hoa: {CÔ DÂU} thành "MINH ANH".
`;

const guides: GuideInput[] = [
  {
    slug: "tao-thiep-dau-tien",
    title: "Tạo thiệp cưới đầu tiên",
    summary: "Chọn mẫu, thay ảnh và chữ, rồi xuất bản để có đường dẫn gửi khách.",
    updatedAt: "2026-12-18",
    body: firstInvitation,
  },
  {
    slug: "ho-so-cuoi",
    title: "Hồ sơ cưới: nhập một lần, điền vào mọi thiệp",
    navTitle: "Hồ sơ cưới",
    summary: "Lưu tên, ngày cưới, các lễ và tài khoản mừng để trình thiết kế tự điền vào thiệp.",
    updatedAt: "2026-12-18",
    body: weddingProfile,
  },
];

export default guides;
