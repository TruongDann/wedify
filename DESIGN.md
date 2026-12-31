# Wedify – design system

Chuẩn giao diện cho **toàn bộ `src/`**, lấy từ editor (`src/app/editor`, `src/features/editor`) — phần đã được làm kỹ nhất.
Trang mới hoặc trang đang sửa (dashboard, khách mời, đăng nhập, landing…) phải theo file này.
Khu dashboard người dùng (`/dashboard/**`) có thêm hướng dẫn riêng ở [`DASHBOARD.md`](DASHBOARD.md).

> Phạm vi: đây là giao diện **của ứng dụng** (thanh công cụ, panel, form, dashboard).
> Nội dung **trên thiệp** (chữ, màu, font người dùng chọn trong canvas / trang xem thiệp) không theo file này.

## 1. Nguồn chuẩn

| Ở đâu | Dùng cho |
|---|---|
| `src/app/globals.css` → `@theme` | Token màu, font, kích thước cho Tailwind (`bg-primary`, `text-ink-3`, `border-line`…) |
| `src/constants/theme.ts` → `appTheme` | Theme Ant Design, gắn ở `src/app/layout.tsx`. Màu trùng với token CSS |

Quy tắc:
- Chỉ dùng **class token** (`text-ink`, `border-line`, `bg-surface-muted`…). Không viết hex tay, không dùng thang màu mặc định của Tailwind (`slate-*`, `gray-*`, `blue-*`…) cho giao diện ứng dụng.
- Cần màu mới → thêm token vào **cả** `@theme` lẫn `appTheme` (nếu antd cần), rồi cập nhật bảng dưới.
- Không bọc thêm `ConfigProvider theme=…` ở trang con (trừ `locale`): theme nằm ở `AntdProvider`, đặt trong layout của từng khu có dùng antd. Thêm khu mới dùng antd thì thêm `AntdProvider` vào layout của khu đó.
- Trang công khai (trang chủ, blog, hướng dẫn, pháp lý, bảng giá, giới thiệu video và LED, 404) **không dùng antd** để tải nhanh. Dùng `src/components/ui/`: `ButtonLink` / `buttonClass`, `FaqList`, `Dialog`, `SiteLink` (thay `next/link` khi dẫn tới editor, dashboard, kho mẫu, đăng nhập).

## 2. Màu

Chủ đạo xanh tím, phối lavender, nền trắng.

| Token (Tailwind) | Hex | Dùng cho |
|---|---|---|
| `primary` | `#4F5BEF` | Nút chính, viền ô đang chọn, gạch chân tab, thanh trượt |
| `primary-dark` | `#3F49D1` | Trạng thái nhấn (active) của nút chính |
| `accent` | `#5865F2` | Hover nút chính; điểm cuối gradient (`from-primary to-accent`) cho nút đặc biệt (vd. "Xóa nền (AI)") |
| `primary-soft` | `#EFEBFF` | Nền mục đang chọn (chip, ô biểu tượng), hover tiêu đề section |
| `lavender` | `#C4B5FD` | Điểm nhấn trang trí, thanh cuộn |
| `azure` / `azure-soft` | `#8DAAD6` / `#DCE6F4` | Nền xanh trời của hero trang chủ (chuyển xuống `surface-subtle`) |
| `link` | `#4F5BEF` | Chữ dạng link, icon/nhãn đang chọn |
| `ink` | `#1F2040` | Chữ chính, tiêu đề, icon mặc định |
| `ink-2` | `#4A4C6A` | Chữ phụ đậm, tiêu đề mục nhỏ (`SectionTitle`) |
| `ink-3` | `#6B6D8C` | Mô tả, nhãn, icon phụ, chữ tab chưa chọn |
| `ink-4` | `#A3A5BF` | Placeholder, chữ vô hiệu, icon rất mờ |
| `line` | `#E8E4F5` | Viền mặc định (panel, thẻ, ô) |
| `line-subtle` | `#F1EEF9` | Đường kẻ rất nhạt (đáy header) |
| `line-strong` | `#D6D0EC` | Viền ô nhập, chip, hover viền ô |
| `surface-subtle` | `#F8F7FF` | Nền nhẹ cho vùng nhóm, hover hàng danh sách |
| `surface-muted` | `#F3F0FF` | Hover nút icon, nền ô chưa có ảnh, mục đang chọn ở thanh bên |
| `canvas` | `#ECE8FA` | Nền vùng làm việc quanh thiệp |
| `renderer-gray` | `#e8e8e8` | Nền trang xem thiệp |

Màu trạng thái (thành công / cảnh báo / lỗi): dùng của antd (`message`, `Tag color="green|gold|red"`, `Alert type=…`), không tự đặt màu.

## 3. Chữ

- Font giao diện: **SN Pro** (`--font-ui`, đã gán cho `body` và antd), khai báo trong `globals.css`, file ở `public/assets/fonts/sn-pro`. Không đặt `font-family` riêng cho UI.
- Các font khác trong `globals.css` (Dancing Script, Playfair, Montserrat…) chỉ dành cho **nội dung thiệp**.

| Vai trò | Class | Ví dụ |
|---|---|---|
| Tiêu đề panel / trang | `text-base font-semibold leading-6 text-ink` (16px) | "Văn bản", "Lớp" ở đầu panel trái, "Cài đặt thiệp" ở panel phải |
| Tiêu đề mục | `text-[15px] font-semibold leading-[22px] text-ink` | "Đoạn phát", "Biểu tượng nhạc" |
| Tiêu đề section gập / nút | `text-sm font-semibold` (14px) | `SectionHeader`, nút antd |
| Chữ thường | `text-sm text-ink` | Nội dung panel phải |
| Nhãn ô nhập | `text-sm font-medium text-ink-2` (14px/500) | "Danh mục", "Cỡ chữ" (`PropertyRow`) |
| Chữ trong ô nhập / chọn | 15px (đặt trong `appTheme`) | `Input`, `InputNumber`, `Select` |
| Mô tả | `text-sm leading-5 text-ink-3` | Dòng mô tả dưới tiêu đề panel |
| Nhãn phụ | `text-[13px] leading-5 text-ink-3` | Dòng nhỏ phía trên tiêu đề ("Thiết lập chung") |
| Tiêu đề nhóm nhỏ | `text-[13px] font-semibold text-ink-2` | `SectionTitle` |
| Chú thích | `text-xs text-ink-3` | Ghi chú dưới ô, số đếm |

Độ đậm: 400 thường, 500 nhãn ô nhập / nhãn tab chưa chọn, 600 tiêu đề / nút / mục đang chọn. Không dùng 700+ trong UI.

## 4. Bo góc, viền, bóng

| | Giá trị | Dùng cho |
|---|---|---|
| `rounded-full` | | Nút icon tròn, chip, thanh công cụ nổi, avatar |
| `rounded-2xl` (16px) | | Thẻ / khối section ở panel phải, card dashboard |
| `rounded-xl` (12px) | | Ô tìm kiếm, khối thông tin nhỏ |
| `rounded-[10px]` | = antd `borderRadius` | Ô chọn (`Tile`), ô ảnh thư viện, ô nhập |
| `rounded-lg` (8px) | = antd `borderRadiusSM` | Hàng danh sách (bảng Lớp), nút nhỏ trong hàng |

- Viền: `border border-line` mặc định; `border-line-strong` cho ô nhập / chip; `border-primary` khi đang chọn.
- Bóng: hạn chế. Chỉ dùng cho lớp nổi:
  - Thanh công cụ nổi trên canvas: `shadow-[0_4px_16px_rgba(0,0,0,0.18)]`
  - Trang thiệp trên canvas: `shadow-lg`
  - Nút nổi nhỏ (mũi tên cuộn chip): `shadow-sm`
  - Nút antd: không bóng (đã tắt trong `appTheme`).

## 5. Bố cục editor (tham chiếu cho các màn tương tự)

| Vùng | Kích thước | Class chính |
|---|---|---|
| Header | cao 64px, cố định | `h-16 bg-white border-b border-line-subtle px-6` |
| Thanh tab dọc (rail) | rộng 85px (`w-sidebar`) | Nút `h-14` icon 20 + nhãn `text-xs`; đang chọn `bg-surface-muted text-link` |
| Panel trái | 294px, gập được | `bg-white border-r border-line`; header `px-4 pt-4.5 pb-1` |
| Panel phải | 350px | `bg-white border-l border-line`; nội dung `p-4 space-y-3` |
| Vùng canvas | còn lại | nền `bg-canvas` |

Khoảng cách: lề trong panel `px-4`; khoảng giữa các khối `gap-2` / `space-y-3`; lưới ô ảnh `grid grid-cols-3 gap-2`.

## 6. Thành phần

Dùng lại cái có sẵn trước khi tự viết.

**Ant Design** (đã theme sẵn): `Button`, `Input`, `Select`, `Slider`, `Switch`, `Segmented`, `Tooltip`, `Dropdown`, `Modal`, `ColorPicker`, `InputNumber`.

Popup của antd dùng `src/vendor/rc-portal.tsx` thay cho `@rc-component/portal` (alias trong `next.config.ts`): bản gốc vẽ lại
không dứt khi kéo thanh trượt và làm sập trang. Đặt `<App>` ngoài trang sửa, không đặt trong component vẽ lại theo từng lần chỉnh.

- Nút chính: `<Button type="primary">`; nút phụ: `<Button>`; nút chữ: `type="text"`. Cao mặc định 36px (`controlHeight`).
- Thông báo: `const { message } = App.useApp()` (trang nằm trong `<App>`), hoặc `message.useMessage()` + `contextHolder` ở trang chưa có `<App>`. Không dùng `window.alert`.

**Thành phần riêng của editor**

| Thành phần | File | Dùng khi |
|---|---|---|
| `PanelTabs` | `src/features/editor/panels/left/ui.tsx` | Tab gạch chân trong panel |
| `Chip`, `ChipRow` | như trên | Bộ lọc dạng viên thuốc, hàng cuộn ngang |
| `Tile` | như trên | Ô chọn ảnh / mẫu, có dấu tích khi chọn |
| `SearchBox` | như trên | Ô tìm kiếm nhỏ |
| `SectionTitle`, `LinkButton` | như trên | Tiêu đề nhóm nhỏ + hành động "Xem tất cả" |
| `SectionHeader` | `src/features/editor/shared/SectionHeader.tsx` | Tiêu đề section gập/mở ở panel phải (chevron xoay 90°) |
| Thanh công cụ nổi | `src/features/editor/components/ElementToolbar.tsx` | Hành động trên phần tử: `rounded-full bg-white` + bóng nổi, nút `w-9 h-9 rounded-full hover:bg-surface-muted` |

**Mẫu lặp lại**
- Nút icon: `w-9 h-9 rounded-full flex items-center justify-center text-ink hover:bg-surface-muted transition-colors`, luôn có `aria-label` + `Tooltip`.
- Mục chọn được (ô, chip, hàng): mặc định `border-line`, hover `border-line-strong` hoặc `bg-surface-subtle`, đang chọn `border-primary` + `bg-primary-soft`/`bg-surface-muted` + `text-link`.
- Khối ở panel phải: `bg-white border border-line rounded-2xl` với header `px-4 py-3 font-medium text-sm border-b`.
- Trạng thái trống: chữ `text-[13px] text-ink-3` căn giữa, một câu hướng dẫn việc cần làm ("Thiệp chưa có phần tử nào.").
- Đang xử lý: `loading` của antd `Button` + đổi nhãn ("Đang xóa nền…"); việc dài thì thêm `message.loading`.

## 7. Icon

- Dùng **`lucide-react`**. Cỡ 16 trong nút / toolbar, 14 trong hàng danh sách, 20 ở thanh tab dọc (`strokeWidth={1.6}`).
- Icon đổi trạng thái (mở/gập, Xem trước ↔ Chỉnh sửa…): dùng `MorphIcon` ở `src/features/editor/shared/MorphIcon.tsx` (thư viện `morphicons`) với dữ liệu icon từ gói `lucide`, thay vì xoay icon bằng CSS. Ví dụ `<MorphIcon icon={open ? ChevronUp : ChevronDown} size={14} />`.
- Không dùng emoji trong giao diện. `@ant-design/icons` còn ở code cũ — khi sửa file nào thì chuyển sang lucide.

## 8. Chữ trong giao diện

- Tiếng Việt, viết hoa chữ đầu câu ("Thêm hộp văn bản", không "Thêm Hộp Văn Bản").
- Ngắn, theo hành động: nút là động từ ("Nhân đôi", "Khôi phục ảnh gốc").
- Phím tắt ghi trong tooltip: `"Nhân đôi (Ctrl+D)"`.
- `aria-label`, `title`, thông báo lỗi cũng bằng tiếng Việt; lỗi nói rõ cần làm gì ("Ảnh quá nhỏ để xóa nền…, hãy dùng ảnh rõ nét hơn").
- Comment trong code: tiếng Việt, theo phong cách file đang sửa.

## 9. Tương tác

- Mọi thứ bấm được có hover (`transition-colors`) và `type="button"`.
- Vô hiệu hóa: `disabled:opacity-50 disabled:cursor-not-allowed` (antd tự xử lý).
- Ô đang focus: viền `border-primary` (`focus-within:border-primary`).
- Thao tác nhanh nên có phím tắt (xem `src/app/editor/page.tsx`), bỏ qua khi người dùng đang gõ trong ô nhập.

**Chuyển động** (khai báo trong `globals.css`)

| Việc | Dùng |
|---|---|
| Đổi màu, mờ / hiện | `ease-smooth` 200ms, hoặc mờ đều 150ms. Không kéo dài độ mờ theo quãng di chuyển |
| Di chuyển, đổi cỡ | `ease-spring` 300–600ms. `ease-spring-soft` (lố rất nhẹ) cho nút, thẻ; `ease-spring-bounce` chỉ cho biểu tượng nhỏ như trái tim |
| Nút, chip ở trang công khai | Class `press` thay cho `transition-colors`: lún khi nhấn rồi bật lại |
| Nội dung vừa đổi tại chỗ | Class `pop-in` |
| Hộp thoại | `Dialog`: mở theo lò xo, đóng nhanh hơn, trên điện thoại trượt từ đáy |
| Ảnh mẫu đi từ thẻ sang trang chi tiết | `<ViewTransition name={templateMorphName(id)} share="template-morph" default="none">` ở cả hai trang |

- Chỉ chuyển động `translate`, `scale`, `rotate`, `opacity`. Không chuyển động `width`, `top`, bóng mờ lớn trên vùng rộng.
- Chuyển động phải cho biết điều gì đó (vật đi đâu, vừa bấm gì). Không thêm hiệu ứng lặp vô hạn để trang trí.
- Hiệu ứng mới phải tắt trong khối `prefers-reduced-motion` ở `globals.css`.

## 10. Ngoại lệ và nợ thiết kế hiện có

Khi sửa các chỗ này thì chuyển sang token; không nhân rộng thêm.

| Chỗ | Lệch thế nào |
|---|---|
| `src/app/dashboard/invitations/[id]/guests`, `features/dashboard/components/InvitationActivityDrawer.tsx` | Dùng `slate-*`, `emerald-*`, `cyan-*`, `amber-*` thay vì token (các trang dashboard khác đã chuyển sang token) |
| `src/app/login`, `register`, `page.tsx`, `create`, `features/invitation` | Còn màu Tailwind mặc định |
| `src/features/editor/shared/EmptyState.tsx` | `text-gray-400` → nên là `text-ink-4`/`text-ink-3` |
| `Tile` trong `left/ui.tsx` | Dấu tích dùng hex `#3574D4` → nên là `bg-primary` |
| Nhiều file editor | Còn trộn `text-xs`/`text-sm` với cỡ px; theo bảng mục 3 khi chạm vào |

## 11. Checklist trước khi xong một giao diện

- [ ] Không có hex tay hay `slate/gray/blue-*` mới; chỉ dùng token.
- [ ] Dùng lại thành phần ở mục 6 nếu có.
- [ ] Icon lucide, cỡ đúng; nút icon có `aria-label` + tooltip.
- [ ] Chữ tiếng Việt, viết hoa đầu câu, có trạng thái trống / đang xử lý / lỗi.
- [ ] Hover, focus, disabled đầy đủ.
