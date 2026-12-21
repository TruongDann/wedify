import type { GuideInput } from "../guides";

const publish = `
Xuất bản là bước tạo đường dẫn để khách mở thiệp. Trước khi xuất bản, thiệp chỉ là bản nháp mà chỉ bạn xem được.

## 1. Xuất bản từ trình thiết kế

1. Bấm **Xuất bản** ở góc trên → **Xuất bản lên Wedify…**.
2. Kiểm tra **Tên thiệp** và **Ngày tổ chức**.
3. Bấm **Xuất bản**. Wedify lưu thiệp vào tài khoản, mở thiệp cho khách và đưa bạn về [Thiệp của tôi](/dashboard/invitations).

![Hộp xuất bản thiệp: "Chỉ lưu" giữ thiệp ở dạng nháp, "Xuất bản" tạo link cho khách](/assets/images/guides/editor-publish.webp)

Sửa thiệp sau khi đã gửi cũng không sao: mở thiệp trong trình thiết kế (**Sửa thiệp**), sửa xong bấm **Xuất bản** lần nữa. Đường dẫn giữ nguyên, khách mở lại sẽ thấy bản mới.

> Thiệp đang là nháp vẫn có nút **Xuất bản** ở tab Chia sẻ trong trang chi tiết thiệp.

## 2. Chia sẻ thiệp

Mở thiệp trong [Thiệp của tôi](/dashboard/invitations), tab **Chia sẻ**:

- **Sao chép đường dẫn** để dán vào Zalo, Messenger, tin nhắn.
- **Gửi kèm lời nhắn**: chọn một mẫu lời nhắn có sẵn đường dẫn thiệp rồi sao chép một lần. Sửa các mẫu ở **Quản lý mẫu lời nhắn**.
- **Mã QR của thiệp**: tải về để in lên thiệp giấy hoặc đặt ở bàn đón khách.
- **Thông tin chia sẻ**: ảnh, tên và mô tả hiện ra khi gửi link qua Messenger, Zalo. Bấm vào ảnh, tên hoặc mô tả để sửa.

![Tab Chia sẻ của một thiệp](/assets/images/guides/invitation-share.webp)

Muốn mỗi khách thấy đúng tên mình trên thiệp? Xem [Gửi link riêng có tên từng khách](/guides/khach-moi-link-rieng).

## 3. Xuất ảnh

Cần ảnh để in hoặc đăng mạng xã hội? Trong trình thiết kế, mở menu **Xuất bản** và chọn **Xuất PNG** hoặc **Xuất JPG**.
`;

const guestLinks = `
Thay vì gửi chung một đường dẫn, bạn thêm từng khách vào danh sách để mỗi người nhận **một link riêng**. Thiệp mở bằng link riêng hiện đúng tên và cách xưng hô của khách, và bạn biết ai đã xem, ai sẽ đến.

## 1. Chuẩn bị thiệp

Thêm tiện ích **Tên khách mời tự động**, hoặc gõ {khách mời} vào một dòng chữ, ví dụ "Trân trọng kính mời {khách mời}". Khi khách mở link riêng, chỗ này hiện thành "Cô Hạnh", "Anh Tuấn"…

## 2. Thêm khách

Mở thiệp trong [Thiệp của tôi](/dashboard/invitations), tab **Khách mời**:

- **Thêm khách**: nhập xưng hô (Anh, Chị, Cô, Chú…), tên, số điện thoại, email, nhóm và ghi chú. Chỉ tên là bắt buộc.
- **Nhập danh sách**: dán danh sách mỗi dòng một khách (có thể kèm số điện thoại sau dấu phẩy), hoặc chọn file CSV. Từ Excel, chọn Tệp → Lưu thành → CSV UTF-8. Bấm **File mẫu** để tải file có sẵn các cột tên, xưng hô, SĐT, email, nhóm, ghi chú.

![Danh sách khách mời theo nhóm](/assets/images/guides/invitation-guests.webp)

## 3. Gửi lời mời

1. Bấm **Mẫu lời mời** để soạn lời nhắn cho từng nhóm (gia đình, bạn bè, đồng nghiệp…). Chèn {xung_ho}, {ten} và {link} vào chỗ cần điền.
2. Ở mỗi khách, bấm **Sao chép lời mời**: lời nhắn đã điền tên và link riêng được sao chép, bạn chỉ việc dán vào Zalo hay Messenger của khách. Khách được đánh dấu **Đã gửi**.
3. Chỉ cần link? Bấm biểu tượng liên kết bên cạnh để sao chép link riêng.

## 4. Theo dõi

Mỗi khách có hai trạng thái: lời mời (**Chưa gửi**, **Đã gửi, chưa xem**, **Đã xem thiệp**) và phản hồi (**Tham dự**, **Không tham dự**, **Chưa phản hồi**). Lọc theo trạng thái hoặc nhóm để biết cần nhắc ai.

## 5. Số khách theo gói

| Gói | Khách có link riêng mỗi thiệp |
|---|---|
| Free | 10 |
| Basic | 100 |
| Premium | Không giới hạn |

Khách tự xác nhận tham dự qua đường dẫn chung của thiệp không tính vào số này.
`;

const linkAndExpiry = `
Tab **Cài đặt** trong trang chi tiết thiệp gom các thiết lập về đường dẫn, quyền xem và thời hạn.

![Tab Cài đặt của một thiệp](/assets/images/guides/invitation-settings.webp)

## 1. Công khai thiệp

Công tắc **Công khai thiệp** quyết định khách có xem được thiệp hay không. Tắt đi khi bạn cần sửa lớn hoặc muốn tạm ẩn thiệp: khách mở đường dẫn sẽ chưa xem được, và bật lại bất cứ lúc nào.

## 2. Đường dẫn thiệp

Wedify tự tạo đường dẫn khi bạn tạo thiệp. Bạn đổi được sang tên dễ nhớ, ví dụ tên hai bạn:

- Chỉ gồm chữ không dấu, số và dấu gạch ngang, tối thiểu 3 ký tự.
- Wedify kiểm tra ngay đường dẫn đã có người dùng chưa.
- **Đường dẫn cũ vẫn chạy**: khách mở link cũ (kể cả link riêng) được chuyển sang link mới.

> Đổi đường dẫn **trước khi in mã QR** lên thiệp giấy để mã QR trỏ thẳng tới đường dẫn đẹp.

## 3. Thời hạn và lượt xem

Thời hạn thiệp tính từ lúc xuất bản và phụ thuộc gói (gói Free lưu thiệp 6 tháng). Ô **Thời hạn & lượt xem** cho biết thiệp còn hạn tới ngày nào, thiệp này đã có bao nhiêu lượt xem và hạn mức lượt xem của tài khoản. Cần thêm thời gian hoặc lượt xem thì [nâng cấp gói](/guides/nang-cap-goi) hoặc [mua thêm hạn mức](/guides/mua-them-han-muc).

## 4. Nhân bản và xoá

- **Nhân bản** tạo một thiết kế mới từ thiệp hiện tại, ví dụ để làm thiệp cho lễ ăn hỏi. Bản gốc giữ nguyên; khách mời và lời chúc không được sao chép.
- **Xoá thiệp** xoá vĩnh viễn thiệp; đường dẫn đã gửi sẽ không mở được nữa. Thao tác này không hoàn tác được.
`;

const guides: GuideInput[] = [
  {
    slug: "xuat-ban-thiep",
    title: "Xuất bản và chia sẻ thiệp",
    summary: "Tạo đường dẫn cho khách, gửi kèm lời nhắn, tải mã QR và đổi ảnh xem trước khi chia sẻ.",
    updatedAt: "2026-12-18",
    body: publish,
  },
  {
    slug: "khach-moi-link-rieng",
    title: "Gửi link riêng có tên từng khách",
    navTitle: "Link riêng cho từng khách",
    summary: "Thêm hoặc nhập danh sách khách, sao chép lời mời đã điền tên và theo dõi ai đã xem.",
    updatedAt: "2026-12-18",
    body: guestLinks,
  },
  {
    slug: "duong-dan-va-thoi-han",
    title: "Đường dẫn, công khai và thời hạn thiệp",
    navTitle: "Đường dẫn và thời hạn",
    summary: "Đổi đường dẫn dễ nhớ, tạm ẩn thiệp, xem thời hạn, nhân bản hoặc xoá thiệp.",
    updatedAt: "2026-12-18",
    body: linkAndExpiry,
  },
];

export default guides;
