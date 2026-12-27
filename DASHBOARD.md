# Wedify – dashboard người dùng

Hướng dẫn dựng khu **dashboard** (`/dashboard/**`) — nơi cô dâu chú rể quản lý thiệp, lời chúc, quà, khách tham dự,
gói dịch vụ và tài khoản. Đọc cùng [`DESIGN.md`](DESIGN.md): file này chỉ nói phần **riêng của dashboard**;
màu, chữ, icon, chuyển động vẫn theo DESIGN.md.

> Tham khảo bố cục: dashboard của CineLove (`cinelove.me/dashboard`, đã khảo sát 2026-12-01).
> Lấy **bố cục và nhịp** của họ, nhưng **màu và thành phần là của Wedify** (bảng ở mục 2). Không chép chữ, ảnh,
> thương hiệu hay tính năng trả phí của họ.

---

## 1. Khung trang (layout shell)

```
┌──────────── 260px ────────────┬──────────────────────── phần còn lại ────────────────────────┐
│ Logo Wedify                   │ Thanh trên (64px): [☰ thu gọn] [Tìm kiếm Ctrl+K] … [Nâng cấp] [🔔] [Avatar ▾] │
│                               ├───────────────────────────────────────────────────────────────┤
│ TRANG CHỦ                     │                                                               │
│  Tổng quan                    │   Nội dung trang: tối đa 1180px, căn giữa, lề 32px            │
│  Gói dịch vụ của tôi          │   Nền vùng nội dung: bg-surface-subtle                        │
│  Tạo thiệp mới                │                                                               │
│ THIẾT KẾ CỦA TÔI              │                                                               │
│  …                            │                                                               │
│ (cuộn được)                   │                                                               │
├───────────────────────────────┤                                                               │
│ [Avatar] Tên · Gói Free    ⇅  │                                                               │
└───────────────────────────────┴───────────────────────────────────────────────────────────────┘
```

| Vùng | Quy cách |
|---|---|
| Layout | `src/app/dashboard/layout.tsx` (client component bọc mọi trang `/dashboard/**`). Trang chỉ render phần nội dung. |
| Thanh bên | Rộng 260px, `bg-white border-r border-line`, cố định, cuộn riêng. Mục menu **dùng chung dữ liệu với menu ☰ của editor** (`src/features/editor/components/AppMenuDrawer.tsx`): tách `SECTIONS` ra `src/constants/appNav.ts`, cả hai nơi import. |
| Mục menu | Cao 36px, `rounded-full px-3 gap-3`, chữ `text-[14.5px] font-medium text-ink-2`, icon lucide 18px `text-ink-3`. Hover `bg-surface-muted`. **Đang chọn**: `bg-primary-soft text-link font-semibold`, icon `text-link`. Khoảng cách giữa mục 2px. |
| Tiêu đề nhóm | `text-[11.5px] font-semibold uppercase tracking-[0.08em] text-ink-3`, cách nhóm trước 18px. |
| Mục "Sắp có" | Chữ `text-ink-4`, không bấm được, `title="Sắp có"`. Hiện tại: Website khác. |
| Chân thanh bên | Avatar 32px + tên (14px/600) + tên gói (12px `text-ink-3`); bấm mở `UserMenu` (dùng lại `src/features/editor/components/UserMenu.tsx`). |
| Thanh trên | Cao 64px, nền trong suốt (cùng nền nội dung), không viền. Ô tìm kiếm `rounded-full bg-white border border-line h-9 w-80` có gợi ý phím `Ctrl K`; nút "Nâng cấp" (ẩn với gói Premium) `bg-primary-soft text-link rounded-full`; chuông thông báo; avatar. |
| Mobile (< 1024px) | Thanh bên ẩn, mở bằng nút ☰ ở thanh trên — dùng lại `AppMenuDrawer`. Lề nội dung 16px. |
| Đánh dấu mục đang chọn | So `usePathname()` với `href`; mục cha sáng khi đang ở trang con (vd. `/dashboard/invitations/[id]/guests` → "Thiệp online"). |

---

## 2. Đổi thông số CineLove sang Wedify

| Thành phần | CineLove | Wedify dùng |
|---|---|---|
| Nền vùng nội dung | `#F5F5F7` | `bg-surface-subtle` (#F8F7FF) |
| Chữ chính / phụ / nhạt | `#1D1D1F` / `#515158` / `#6E6E73` | `text-ink` / `text-ink-2` / `text-ink-3` |
| Viền thẻ | `#E7E7EA` | `border-line` |
| Mục menu đang chọn | nền xám `#F4F4F6` | `bg-primary-soft text-link` |
| Dấu chấm cuối tiêu đề trang | hồng `#FF6682` | `text-primary` |
| Nút hành động chính | đen, bo tròn | `<Button type="primary" shape="round">` (xanh tím) |
| Nút "Nâng cấp" | nền hồng nhạt | `bg-primary-soft text-link` |
| Ô icon trạng thái trống | tròn hồng nhạt | tròn `bg-primary-soft`, icon `text-link` |
| Font | CineLove SN Pro | SN Pro (đã có) |

---

## 3. Mẫu dùng lại

Đặt trong `src/features/dashboard/ui/` và **chỉ dùng các mẫu này** để mọi trang đồng nhất.

| Component | Quy cách |
|---|---|
| `PageHeader` | Tiêu đề `text-[40px] font-semibold leading-[1.15] text-ink` + dấu chấm `<span className="text-primary">.</span>`; mô tả `text-[15px] text-ink-2 mt-2`; nút hành động bên phải (tuỳ chọn). Cách nội dung phía dưới 32px. Mobile: tiêu đề 28px. |
| `Card` | `bg-white border border-line rounded-2xl px-5 py-[18px]`, **không đổ bóng**. Có `title` (16px/600) + `description` (13px `text-ink-3`) + `action` (link `text-link text-[13px] font-semibold`). |
| `StatRow` | Hàng 3–4 số liệu **không đóng khung**: nhãn `text-[13px] text-ink-3`, số `text-2xl font-semibold text-ink tabular-nums`; ngăn bởi `border-b border-line` phía dưới cả hàng. Dùng ở đầu trang Lời chúc, Tham dự. |
| `StatCard` | Thẻ số liệu nhỏ có icon (trang Quà tặng): `Card` + icon 16px + nhãn 13px + số 24px/600 + chú thích 12px. Thẻ nổi bật (số dư) nền `bg-primary-soft border-primary/20`. |
| `FilterBar` | `Card` chứa lưới ô lọc: mỗi ô có nhãn `text-[13px] font-medium text-ink-2` trên, `Input`/`Select` antd dưới. Hàng chip lọc nhanh dùng `Chip` của editor (`src/features/editor/panels/left/ui.tsx`) kèm số đếm ("Tất cả 0"). |
| `DataTable` | `Card` bọc antd `Table` (`size="middle"`, `pagination={{ pageSize: 20 }}`), đầu bảng `text-[13px] font-medium text-ink-3 bg-surface-subtle`. Phía trên bảng ghi tổng `text-[13px] text-ink-3` ("12 lời chúc"). |
| `EmptyState` | Căn giữa: ô tròn 56px `bg-primary-soft` + icon lucide 22px `text-link`; tiêu đề `text-base font-semibold text-ink`; mô tả `text-[13px] text-ink-3`; nút phụ `<Button shape="round">` dẫn tới việc cần làm. **Mọi danh sách đều phải có trạng thái trống** (theo mục 6 DESIGN.md). |
| `LinkList` | Danh sách hàng bấm được trong `Card`: icon 16px + chữ 14px + `ChevronRight` cuối hàng, hover `bg-surface-subtle`, ngăn bởi `divide-y divide-line-subtle`. |
| `UsageMeter` | Nhãn + icon, số `0 / 300` bên phải, thanh tiến độ cao 4px `bg-line` / `bg-primary`; quá 80% đổi `bg-amber-500`, 100% `bg-red-500` (màu trạng thái — ngoại lệ hợp lệ của DESIGN.md mục 2). |
| `Callout` | Khung thông tin: `bg-primary-soft/60 border border-primary/20 rounded-xl p-4`, icon `Info`, chữ 13px, nút phụ nhỏ. |
| `PageTabs` | Tab gạch chân (`PanelTabs` của editor) cho trang có nhiều phần (Gói dịch vụ: Tính năng / Add-on / Lịch sử). |

Trạng thái chung cho **mọi trang có gọi API**: đang tải → `Skeleton` antd đúng hình khối (không spinner giữa trang);
lỗi → `Callout` đỏ nhạt + nút "Thử lại"; chưa đăng nhập → chuyển `/login?next=<đường dẫn hiện tại>`.

---

## 4. Từng trang

Gọi API qua `userAuth.apiFetch` (`src/lib/auth.ts`); không gọi `fetch` thẳng tới `API_BASE_URL` trong trang.
Không còn dữ liệu mẫu cứng (vd. "Nguyễn Anh" ở trang Hồ sơ hiện tại phải bỏ).

| Mục menu | Route | Nội dung | API |
|---|---|---|---|
| **Tổng quan** | `/dashboard` | `PageHeader` "Chào {tên}." + nút "Tạo thiệp mới". Lưới 2 cột (8/4): **Thiệp gần đây** (3 thiệp mới nhất, link "Tất cả thiệp"; trống → nút "Khám phá mẫu thiệp") · **Từ những người thương** (`LinkList`: Lời chúc / Quà tặng / Tham dự / Ví với số đếm) · **Hạn mức & gói** (`UsageMeter` x3 + nút "Quản lý gói") · **Lối tắt** (Mẫu thiết kế, Mẫu yêu thích, Thiệp thực tế, Video hướng dẫn). | `GET /invitations/mine`, `GET /invitations/:id/wishes`, `GET /invitations/:id/gifts`, `GET /invitations/:id/rsvp-stats`, `GET /wallet/me`, `GET /auth/me` |
| **Gói dịch vụ của tôi** | `/dashboard/plan` | `PageTabs`: Tính năng gói · Lịch sử. Thẻ gói hiện tại (tên, giá, ngày hết hạn `planExpiresAt`, nút "Nâng cấp gói"), `Card` "Mức sử dụng" (`UsageMeter`: lượt xem = tổng `viewCount` các thiệp / `maxViews`; số thiệp / `maxInvitations`; ảnh / `maxImages` — backend chưa đếm ảnh đã dùng thì ẩn thanh này), "Chi tiết gói" (`storageDurationMonths`, `maxImages`, `maxViews`; tính năng ✓ / gạch mờ theo `hasWatermarkRemoval`, `hasCustomMusic`, `hasCustomFont`, `hasZenAi`). Bảng so sánh 3 gói lấy từ `GET /plans`. | `GET /auth/me` (plan), `GET /plans`, `GET /invitations/mine` |
| **Tạo thiệp mới** | `/dashboard/templates` | Thư viện mẫu (chip lọc theo danh mục / phong cách, lưới thẻ mẫu, nút "Xem trước" / "Dùng mẫu này") — dùng lại logic trang chủ `src/app/page.tsx`, kiểm tra quyền gói như hiện tại (`REQUIRE_PREMIUM`). | `GET /templates`, `GET /template-categories`, `GET /template-styles` |
| **Thiệp online** | `/dashboard/invitations` | `PageHeader` "Thiệp của tôi." + "Tạo thiệp mới"; dòng lượt xem `UsageMeter` thu gọn; lưới thẻ thiệp (ảnh, tên, ngày cưới, trạng thái, menu ⋯: Sửa / Khách mời / Xem / Xoá); trống → `EmptyState`. Giữ trang con `[id]/guests`. | `GET /invitations/mine`, `PATCH`/`DELETE /invitations/:id`, `POST /invitations/:id/publish` |
| **Lời chúc** | `/dashboard/wishes` | `PageHeader` "Hộp lời chúc."; `StatRow`: đã nhận / số thiệp có lời chúc / nhận gần nhất; `FilterBar`: tìm, thiệp, thời gian, sắp xếp; `DataTable`: người gửi, lời chúc, thiệp, thời gian, ẩn/hiện. | `GET /invitations/mine` → `GET /invitations/:id/wishes`; `PATCH /wishes/:id/hidden` |
| **Quà tặng** | `/dashboard/gifts` | `PageHeader` "Quà tặng & mừng cưới."; 4 `StatCard` (số dư có thể rút — nổi bật, nút "Xem ví"; quà đã nhận; tổng giá trị; số thiệp có quà); `Callout` chính sách theo gói; 2 cột: "Quà gần đây" (danh sách / trống) · "Quản lý" (`LinkList`: Số dư & giao dịch, Tài khoản ngân hàng, Lịch sử rút tiền, Chính sách quà tặng). Trang ví (`/dashboard/wallet`) là trang con: ô "Tài khoản nhận tiền" (`BankAccountSection`, thêm / đổi / xoá qua hộp thoại, tên chủ tài khoản tự đổi sang in hoa không dấu khi rời ô), form rút chỉ còn số tiền và rút về tài khoản đã lưu. | `GET /invitations/:id/gifts`, `GET /wallet/me`, `GET /wallet/withdrawals`, `POST /wallet/withdrawals`, `GET/PUT/DELETE /wallet/bank-account` |
| **Xác nhận tham dự** | `/dashboard/rsvp` | `PageHeader` "Phản hồi tham dự."; `StatRow`: phản hồi / xác nhận tham dự / người dự kiến / thiệp có phản hồi; `FilterBar`: tìm thiệp + sắp xếp + chip (Tất cả / Có phản hồi / Chưa có phản hồi); danh sách thẻ theo từng thiệp → bấm vào mở `/dashboard/invitations/[id]/guests`. | `GET /invitations/mine` → `GET /invitations/:id/rsvp-stats` |
| **Hoạt động** | `/dashboard/activities` | `PageHeader` (nút chuyển "Tất cả / Chưa đọc", "Đánh dấu đã đọc hết") + `PageTabs` theo loại (lời chúc, xác nhận tham dự, quà tặng, thanh toán, ví); một `Card` chia nhóm theo ngày ("Hôm nay", "Hôm qua", ngày), mỗi dòng là `NotificationItem` (icon theo loại, tiêu đề, nội dung 2 dòng, thời gian · tên thiệp, chấm chưa đọc), bấm vào đánh dấu đã đọc và mở `link`; "Xem thêm" tải trang kế. Chuông trên thanh trên (`NotificationBell`) dùng chung `NotificationItem`, số chưa đọc đồng bộ với trang này. | `GET /notifications?type&unread&page`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `POST /notifications/read-all` |
| **Thông tin cá nhân** | `/dashboard/profile` | `PageHeader` + nút "Chỉnh sửa"; `Card` "Hồ sơ" (avatar, họ tên, email + trạng thái xác thực theo `emailVerified`, SĐT; chế độ sửa dùng form antd — API hiện chỉ sửa được `name`, `phone`; đổi avatar cần thêm `avatarUrl` vào `UpdateProfileDto` và tải ảnh qua `POST /uploads/photos`). Không thêm ngày sinh / giới thiệu khi backend chưa có trường. `Card` "Đăng nhập và bảo mật" (phương thức đăng ký theo `providers`; `hasPassword` = false → "Tạo mật khẩu" không cần mật khẩu cũ, ngược lại "Đổi mật khẩu"); `Card` "Thiết bị đang đăng nhập" (trình duyệt · hệ điều hành đọc từ `userAgent`, IP, lúc đăng nhập, hoạt động gần nhất; đăng xuất từng phiên / tất cả thiết bị khác); `Card` "Gói dịch vụ" (gói hiện tại + Nâng cấp); `Card` "Xoá tài khoản" (gửi / huỷ yêu cầu, xoá vĩnh viễn sau 30 ngày). | `GET /auth/me` (`hasPassword`, `providers`, `deletionRequestedAt`), `PATCH /users/me`, `POST /uploads/photos`, `POST /auth/change-password`, `POST /auth/set-password`, `GET /auth/sessions`, `DELETE /auth/sessions/:id`, `POST /auth/logout-others`, `POST`/`DELETE /users/me/deletion-request` |
| **Yêu cầu hỗ trợ** | `/dashboard/support`, `/dashboard/support/[id]` | `PageHeader` + nút "Tạo yêu cầu" (mở `Modal`: chủ đề, tiêu đề, thiệp liên quan, nội dung, tối đa 3 ảnh qua `ImageAttachments`); `PageTabs` theo trạng thái (Chờ hỗ trợ / Đã trả lời / Đã đóng); `Card` danh sách: tiêu đề, `Tag` trạng thái, tin cuối, chủ đề · thiệp · số tin · thời gian. Trang hội thoại: bong bóng tin (của bạn bên phải, đội hỗ trợ bên trái), ô soạn tin kèm ảnh, nút "Đã xong, đóng yêu cầu"; nhắn vào yêu cầu đã đóng thì mở lại. | `GET/POST /support/tickets`, `GET /support/tickets/:id`, `POST /support/tickets/:id/messages`, `POST /support/tickets/:id/close` |
| **Màn hình LED** | `/dashboard/led`, `/dashboard/led/[id]`, `/led/[id]` | `PageHeader` + nút "Tạo màn hình" (tạo từ hồ sơ cưới rồi mở trình sửa với mẫu đầu danh sách); `Callout` cách trình chiếu; lưới thumbnail (`LedStage` dừng hình) kèm tỉ lệ · độ phân giải · phông nền, nút Sửa / Trình chiếu / menu (sao chép link, nhân bản, xoá); trống → `EmptyState`. Trang sửa là editor toàn màn hình, không có khung dashboard (`FULLSCREEN_ROUTES` trong `src/app/dashboard/layout.tsx`, vẫn kiểm tra đăng nhập), dựng giống hệt editor thiệp và dùng lại khung của nó: `LedEditorHeader` (menu, logo, hoàn tác / làm lại, trạng thái lưu, Hồ sơ cưới, Thuộc tính trên tablet, Xem trước, nút chính Trình chiếu mở menu: mở trang, sao chép link, lưu ngay), `EditorSidebar` với danh sách tab riêng (Mẫu, Nền động, Hiệu ứng, Văn bản, Bố cục, Âm nhạc), panel trái `LeftPanelShell` và panel phải `RightPanelShell` (`src/features/editor/panels/PanelShell.tsx`, chung với editor thiệp), nội dung panel trong `src/features/led/LedEditorPanels.tsx`. Chữ trên màn hình là danh sách phần tử tự do như thiệp (`content.texts`, kiểu `LedElement` trong `src/features/led/ledElements.ts`: hộp chữ, đường kẻ, khung mờ; tối đa 40). Tab Văn bản: "Thêm hộp văn bản", Thông tin cưới (tên, ngày, chữ nối; các dòng gắn `field` tự đổi theo), kiểu mặc định, mẫu văn bản, trang trí (đường kẻ, chữ lồng, khung mờ). Tab Bố cục: mẫu dựng sẵn (`LED_LAYOUT_TEMPLATES`) thay toàn bộ chữ một lần, Ctrl+Z để quay lại. Màn hình cũ chưa có `texts` được dựng lại thành phần tử khi mở trình sửa; trang trình chiếu vẫn hiển thị kiểu cũ tới khi lưu. Panel phải: không chọn gì → "Cài đặt màn hình" (tên, màu chủ đạo, khung hình, phần ảnh hiện ra); bấm hộp văn bản → đúng các mục của editor thiệp (`LedTextProperties` dùng lại `TextEffectSection`, `TextStyleSection`, `PaddingSection`, `BorderSection`, `ShadowSection`, `AnimationSection`, `PositionSection`, đổi qua lại % khung ↔ px màn hình) thêm mục "Tuỳ chọn màn hình LED" (màu chung, chữ hoa, khung mẫu); chữ vẽ bằng `LedTextInk`, cùng công thức với `TextView` của trang xem thiệp; nền động gồm 20 cảnh nhiều lớp (`LED_THEMES` có `layered`); các nền cũ (canvas 2D trong `LedBackground`, three.js trong `LedScene3D`) không còn cho chọn, chỉ giữ phần vẽ cho bản đã lưu; hiệu ứng hạt tsParticles v3 (`LedParticles`: pháo hoa, tim bay, giấy màu, tuyết, bong bóng, đom đóm) chạy trên mọi nền; ảnh nền (tải lên hoặc thư viện) không còn cho chọn, `content.backdrop` và các hiệu ứng kim tuyến / cánh hoa / đốm sáng chỉ giữ phần vẽ cho bản đã lưu; tab Âm nhạc (`LedMusicTab`, cùng bố cục tab Âm nhạc của thiệp: thẻ danh sách phát ở trên, "Thư viện nhạc" / "Nhạc của tôi"): danh sách phát tối đa 30 bài từ thư viện `MUSIC_LIBRARY` hoặc tải lên (`POST /uploads/audios`, MP3/M4A/OGG/WAV ≤ 20MB, phát theo Range), lặp cả danh sách / một bài, ngẫu nhiên, âm lượng; trang trình chiếu phát bằng `LedMusicPlayer` (bị chặn tự phát thì nhắc bấm, phím M / N); đường kẻ / khung mờ có màu, độ dày, độ mờ và Vị trí & Kích thước. Canvas `bg-canvas` có nút thu phóng (`ZoomControl`); thao tác trên khung nằm ở `src/features/led/LedCanvasEditor.tsx` và làm giống editor thiệp: bấm để chọn, Shift/Ctrl + bấm để chọn thêm, kéo chỗ trống để quét chọn, chọn một phần tử thuộc nhóm là chọn cả nhóm (`groupId`); khung chọn có chấm góc (phóng đều cả cỡ chữ), chấm cạnh (đổi bề ngang; khung mờ đổi cả chiều cao), nút xoay `RotateHandle` dùng chung với editor thiệp (Shift: từng 15°); kéo thì hít vào giữa, mép khung và mép, tâm phần tử khác (Alt để tắt); thanh công cụ nổi phía trên: một phần tử thì nhân đôi, xoá, thứ lớp, khoá vị trí (`locked`), nhiều phần tử thì nhóm / bỏ nhóm, căn chỉnh, giãn đều, nhân đôi, xoá; nhấp đúp hộp văn bản để gõ chữ ngay trên khung (Enter xong, Shift+Enter xuống dòng, Esc huỷ). Phím tắt: mũi tên để dịch (Shift: bước lớn), Ctrl+A, Ctrl+C / X / V, Ctrl+D, Ctrl+G / Ctrl+Shift+G, Delete, Esc. Mỗi lần kéo, xoay, đổi cỡ là một bước hoàn tác. Tự lưu sau 1,2 giây ngừng chỉnh (Ctrl+S lưu ngay), hỏi lại khi rời trang chưa lưu. Tablet: panel thành lớp phủ; điện thoại: tab ở đáy, panel là bảng trượt từ dưới lên, nút "Cài đặt / Chỉnh sửa" mở panel phải. `/led/[id]` là trang công khai toàn màn hình, ngoài khung dashboard. | `GET/POST /led-screens`, `GET/PUT/DELETE /led-screens/:id`, `GET /led-screens/:id/display` (công khai) |
| **Đóng góp ý kiến** | `/dashboard/feedback` | `PageHeader` + nút "Gửi ý kiến mới" (mở `Modal`: loại góp ý, nội dung, ảnh đính kèm tuỳ chọn); `Callout` "Gặp lỗi cần hỗ trợ?"; `Card` "Ý kiến đã gửi" (danh sách + trạng thái: Đã nhận / Đang xem / Đã phản hồi; trống → `EmptyState`). | **Mới** — xem mục 5 |
| **Video dạm ngõ** | `/dashboard/videos`, `/dashboard/videos/[id]` | Dùng chung dữ liệu, trang danh sách (`LedScreenList`) và trình sửa (`LedEditor`) với Màn hình LED qua prop `kind="video"`: luôn 16:9 1920×1080, một trang, không có mục Khung hình; các tab còn lại giống màn hình LED (Âm nhạc là nhạc ghép vào file). Nút chính là "Tải video" → `LedVideoExport`: chọn Full HD / 4K, tạo MP4 H.264 20 giây ngay trong trình duyệt (`videoExport.ts`, WebCodecs + `mediabunny`), có tiến độ, huỷ, xem thử, tải lại. Màn hình LED dùng chung hộp thoại này (menu nút Trình chiếu): cỡ file theo khung hình, nhiều trang thì dài bằng tổng thời gian các trang. LED nhiều trang: dải trang dưới khung (`LedPageStrip`), trình sửa làm việc trên `pageView(draft, page)` rồi ghép bằng `withPageView`; phát bằng `LedSlides`, chuyển động tính ở `layerMotion` dùng chung với file MP4. Hộp thoại tải có hai công tắc khi bản đó có dùng: Kèm nhạc (giây bắt đầu, độ dài video) và Hiệu ứng của chữ. Nâng cấp lẻ: menu ba chấm ở danh sách → `AddonCheckoutModal` với `target` (`POST /addons/checkout` `{addonId, ledScreenId}`), bản có `upgradedAt` không tính vào hạn mức. Cảnh nền phải vẽ lặp lại được từ seed và bước thời gian cố định (`sceneKit.ts`): không gọi `Math.random()` hay đọc đồng hồ trong cảnh. | `GET /led-screens?kind=video`, `POST /led-screens` `{kind}`, `GET/PUT/DELETE /led-screens/:id` Cả hai trang danh sách: dòng hạn mức dưới tiêu đề (`GET /led-screens/quota?kind=`; Free 3, trả phí 20, hết thì khoá nút tạo và nhân bản), `Callout` chỉ hiện khi đã có bản, trống → `EmptyState` với `video-engagement` / `led-screen`; `?template=<khoá>` (từ trang giới thiệu) mở hộp thoại hỏi tạo từ mẫu. |
| Website khác | — | Chưa làm (sản phẩm mới, chờ mô tả). Menu hiện "Sắp có". | — |

Đường dẫn cũ đổi tên (`/dashboard/gifts` cũ đang gộp cả lời chúc) phải giữ link cũ hoạt động hoặc chuyển hướng.

---

## 5. Backend cần thêm

**Feedback** (module mới `api/src/feedback`, theo cấu trúc các module sẵn có):

```prisma
model Feedback {
  id          String         @id @default(uuid())
  userId      String
  user        User           @relation(fields: [userId], references: [id])
  category    FeedbackType   // IDEA | BUG | OTHER
  content     String         @db.Text
  imageUrl    String?
  status      FeedbackStatus @default(RECEIVED) // RECEIVED | REVIEWING | RESPONDED
  adminReply  String?        @db.Text
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt
}
```

- Thêm quan hệ ngược `feedbacks Feedback[]` vào `model User`, và hai enum `FeedbackType`, `FeedbackStatus`.
- `POST /feedback` (người dùng), `GET /feedback/mine`; admin: `GET /admin/feedback`, `PATCH /admin/feedback/:id` (đổi trạng thái, trả lời).
- Thêm migration Prisma, cập nhật Postman collection (`api/postman/`), trang quản lý ở `/admin/feedback`.

Các số liệu tổng hợp nhiều thiệp (Tổng quan, Lời chúc, Tham dự) **làm phía frontend trước** bằng cách gọi API từng thiệp
(`Promise.all`). Khi số thiệp lớn mới thêm endpoint tổng hợp (`GET /me/summary`) — ghi lại thành issue riêng.

---

## 6. Cách làm

1. **Khung trước**: `layout.tsx` + thanh bên + thanh trên + bộ `ui/` ở mục 3 — một PR (`feat/<issue>-dashboard-shell`).
2. Sau đó **mỗi trang một issue, một nhánh, một PR** vào `dev` theo AGENTS.md; thứ tự gợi ý: Tổng quan → Thiệp online →
   Lời chúc → Quà tặng → Tham dự → Thông tin cá nhân → Gói dịch vụ → Tạo thiệp mới → Đóng góp ý kiến (kèm backend).
3. Mỗi trang xong phải: chạy với API thật (đăng nhập tài khoản thử), đủ trạng thái đang tải / lỗi / trống / có dữ liệu,
   thử ở 1440px và 375px, `npm run typecheck` + `npm run build` qua, không thêm lỗi lint.
4. Trang dashboard đang dùng `slate-*` (nợ thiết kế ở DESIGN.md mục 10): khi làm lại trang nào thì chuyển hết sang token;
   làm xong cả khu thì xoá dòng đó khỏi DESIGN.md.

---

## 7. Trang quản trị (`/admin/**`)

Khu quản trị dùng **đúng khung, thành phần, phiên đăng nhập và cách tải dữ liệu của dashboard**, không có theme riêng.
Mọi quy tắc ở trên áp dụng cho cả `/admin`.

| Phần | Ở đâu |
|---|---|
| Khung trang | `DashboardShell` nhận một `DashboardArea` (`src/features/dashboard/area.ts`): menu, ô thanh đáy, nhãn. Dashboard dùng `USER_AREA`, quản trị dùng `ADMIN_AREA` (`src/features/admin/area.ts`). Thêm trang quản trị = thêm một mục vào `ADMIN_AREA`. |
| Quyền | `AdminShell` kiểm tra `me.role`; tài khoản thường thấy lời nhắn và menu dashboard của họ. API tự kiểm tra lại bằng `RolesGuard`. |
| Danh sách | `useAdminList(path, { search, …bộ lọc })` trả `items`, `total`, `pagination` cho `DataTable`; API trả `{ items, total, page, pageSize }`. |
| Ô bảng | `src/features/admin/components/cells.tsx`: `UserCell`, `StatusTag`, `TierTag`, `TimeCell`, `CopyText`, `RowMenu`, `searchField`. |
| Việc quan trọng | `useConfirmAction()`: hỏi lại bằng câu nói rõ hậu quả, chạy, báo kết quả. Dùng cho tiền, xoá, khoá, gỡ thiệp. |
| Trang có việc chờ | Tab đầu là việc cần xử lý, kèm số đếm (đối soát, rút tiền, hỗ trợ, góp ý). |

| Trang | API |
|---|---|
| `/admin` | `GET /admin/dashboard?days=7\|30\|90` |
| `/admin/users`, `/admin/users/[id]` | `GET /users`, `GET /users/:id`, `PATCH /users/:id/lock`, `POST\|PATCH\|DELETE /admin/users`, `POST /admin/users/:id/plan` |
| `/admin/orders` | `GET /admin/subscriptions\|addon-purchases\|heart-topups`, `POST …/:id/confirm`, `POST …/:id/refund` |
| `/admin/transactions` | `GET /admin/bank-transactions`, `POST …/:id/match`, `POST …/:id/resolve` |
| `/admin/withdrawals` | `GET /admin/withdrawals`, `PATCH /admin/withdrawals/:id` |
| `/admin/invitations`, `/admin/led`, `/admin/wishes` | `/admin/invitations`, `/admin/led-screens`, `/admin/wishes` |
| `/admin/plans`, `/admin/addons`, `/admin/gifts` | `/plans`, `/admin/addons`, `/admin/gifts`, `/admin/gift-items` |
| `/admin/music` | `GET\|POST /admin/music`, `PATCH\|DELETE /admin/music/:id`, `POST /uploads/library-audios`; trình sửa đọc `GET /music` |
| `/admin/templates` | Mẫu trong code + `GET /template-stats` (chỉ xem) |
| `/admin/support`, `/admin/feedback` | `/admin/support/tickets`, `/admin/feedback` |
| `/admin/affiliates`, `/admin/system` | `/affiliates`, `GET /admin/system/health` |

Hoàn tiền chỉ **đánh dấu** đơn và rút lại quyền lợi; người vận hành tự chuyển trả tiền trước.
