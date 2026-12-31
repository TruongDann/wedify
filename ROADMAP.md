# Wedify – kế hoạch bổ sung tính năng (đối chiếu CineLove)

Khảo sát ngày 2026-12-14: đối chiếu code Wedify (nhánh `feat/50-…`) với CineLove (`cinelove.me`, tài khoản gói Free:
dashboard, kho mẫu, trang Tính năng, Hướng dẫn, Bảng giá, Add-on, Credit AI, Đối tác, Website đặc biệt).

**Nguyên tắc chung**

- Giao diện theo [`DESIGN.md`](DESIGN.md) và [`DASHBOARD.md`](DASHBOARD.md): token màu, `src/features/dashboard/ui/*`
  (`PageHeader`, `Card`, `StatRow`, `EmptyState`, `UsageMeter`, `Callout`, `PageTabs`…), icon lucide, chữ tiếng Việt.
  Lấy **bố cục và nhịp** của CineLove (tiêu đề có dấu chấm, thẻ không bóng, danh sách `LinkList`…) như dashboard hiện tại,
  **không chép** chữ, ảnh, tên mẫu hay thương hiệu của họ.
- Ảnh minh hoạ mới theo [`src/features/dashboard/ILLUSTRATIONS.md`](src/features/dashboard/ILLUSTRATIONS.md):
  3D clay, xanh cobalt `#3B4CE0` + lavender + kem, nền trong suốt, góc 3/4, tạo bằng ChatGPT (mục 6).
- Mỗi mục dưới đây = một issue, một nhánh, một PR vào `dev` (theo `AGENTS.md`). Có backend thì làm API + migration
  Prisma + Postman trong cùng PR với trang dùng nó.

---

## 1. Đã có (ngang CineLove)

Trình thiết kế kéo thả (chữ, ảnh, đồ hoạ, nền, nhạc có cắt đoạn, tiện ích, khối mẫu, hiệu ứng, lớp, thước/lưới, phím tắt),
xoá nền AI (chạy trong trình duyệt), màn mở thiệp (phong bì, rèm, 4 cổng ảnh), hiệu ứng rơi, xem trước, xuất bản + QR,
ảnh chia sẻ (OG), link riêng từng khách + đánh dấu đã gửi / đã mở, nhập khách hàng loạt, mẫu lời mời, xác nhận tham dự,
hộp lời chúc, thích, quà bằng tim → ví → rút tiền, QR mừng cưới, đếm ngược / lịch / nhắc lịch / bản đồ / gọi / YouTube /
album / trình chiếu, thống kê từng thiệp, gói Free/Basic/Premium + thanh toán SePay, đăng nhập Google/Facebook,
quản lý phiên đăng nhập, xoá tài khoản, trang quản trị.

## 2. Bảng đối chiếu – phần còn thiếu

| # | Tính năng (CineLove) | Wedify hiện tại | Mức |
|---|---|---|---|
| 1 | Kho mẫu ~165 mẫu, 7 danh mục (cưới, sinh nhật, tốt nghiệp, sự kiện, kỷ niệm, lời chúc, khác), lọc theo gói, sắp xếp, tìm theo tên / mã mẫu, lượt xem / thích / dùng | **1 mẫu** (`ivory-keepsake`) | Rất cao |
| 2 | Trang chi tiết mẫu `/template/:id`: mô tả, "Có trong mẫu này" (tiện ích, số vị trí ảnh, bài nhạc…), 3 bước, mẫu liên quan, xem bản máy tính | Chỉ có modal xem trước | Cao |
| 3 | Hồ sơ cưới: lưu tên cô dâu chú rể, ngày, các lễ, địa điểm, tài khoản mừng; nút "Hồ sơ cưới" trên editor tự điền vào thiệp | Không có (mỗi thiệp tự nhập `profileJson`) | Cao |
| 4 | Góp ý (Feedback) | Trang đã có nhưng **API `/feedback` chưa có** → trang lỗi | Cao (nợ) |
| 5 | Thông báo / Hoạt động gần đây (lời chúc, quà, tham dự, trả lời hỗ trợ, thanh toán) | Chuông chỉ hiện trạng thái trống | Cao |
| 6 | Mẫu yêu thích theo tài khoản | Lưu `localStorage` | Trung bình |
| 7 | Đường dẫn riêng cho thiệp (đổi slug) | Slug tự sinh, không sửa được | Trung bình |
| 8 | Giới hạn "tên khách mời tự động" theo gói (10 / 100 / không giới hạn) | Không giới hạn | Trung bình |
| 9 | Phong bì trong thân thiệp (mở ra thấy ảnh), video nền, hiệu ứng hạt | Chưa có (đã có sẵn icon `envelope-effect`, `particle-effect`, `custom-form` chưa dùng) | Trung bình |
| 10 | Khối mẫu 21 cụm, 4 nhóm (Ảnh, Thông tin, Lịch trình, Lời mời) | 10 khối | Trung bình |
| 11 | Cửa hàng Add-on: + lượt xem, + ảnh, + thiệp, + thời hạn, + credit AI; tab Add-on / Lịch sử ở trang Gói | Không có | Cao (doanh thu) |
| 12 | Credit AI: số dư, cách nhận theo gói, giá mỗi lần (xoá nền, giọng đọc, tạo ảnh), lịch sử | Xoá nền miễn phí, không có credit | Trung bình |
| 13 | Chính sách quà theo gói (% giá trị nhận được), bộ sưu tập quà tuỳ chỉnh, tài khoản ngân hàng lưu sẵn | **Đã làm 2026-12-18** (phần tỉ lệ): `plans.giftSharePercent` Free 0% / Basic 70% / Premium 90%, sửa được ở quản trị gói; tính theo gói còn hạn **lúc đổi tim ra tiền** (gói hết hạn = Free, tim vẫn giữ trong ví); `/hearts/me` trả `sharePercent`, `cashoutRateVnd`; bỏ `HEART_CASHOUT_VND`. Ví, Quà tặng, Gói, Bảng giá, Điều khoản đã cập nhật. Tài khoản ngân hàng đã điền sẵn từ lần rút trước. Chưa làm: bộ sưu tập quà tuỳ chỉnh | Trung bình |
| 14 | Yêu cầu hỗ trợ (ticket có hội thoại, đính kèm ảnh + thiệp) | Không có | Trung bình |
| 15 | Trung tâm hướng dẫn (~48 bài, 9 nhóm) + video | Không có | Trung bình |
| 16 | Thiệp thực tế (showcase thiệp khách đồng ý công khai) | Không có | Thấp |
| 17 | Trang pháp lý (điều khoản, bảo mật, thanh toán, hoàn tiền, khiếu nại, thông tin doanh nghiệp) | Không có — **cần trước khi thu tiền thật** | Cao |
| 18 | Ẩn "Made with …" là một công tắc trong cài đặt hiển thị | **Đã làm 2026-12-18**: công tắc "Ẩn logo Wedify" (Cài đặt thiệp → Hiển thị, `canvasSettings.viewer.hideBranding`), khoá khi gói chưa có `hasWatermarkRemoval`; `GET /invitations/by-slug/:slug` trả `hideBranding` đã kiểm tra gói còn hạn của chủ thiệp | Thấp |
| 19 | Video dạm ngõ (video 16:9, 20 giây, lặp trên TV; 3 bản miễn phí) | Đã có (đợt đầu, xem giai đoạn 4) | Sản phẩm mới |
| 20 | Màn hình LED tiệc cưới (phông nền động có tên, khớp tỉ lệ màn LED) | Đã có (đợt đầu, xem giai đoạn 4) | Sản phẩm mới |
| 21 | Website đặc biệt (trang tương tác: sinh nhật thổi nến, thư xin lỗi, trò chơi tỏ tình…) | Menu "Sắp có" | Sản phẩm mới |
| 22 | Chương trình đối tác cho studio (quản lý thiệp nhiều khách, branding riêng, bàn giao) | Chỉ có API affiliate (giới thiệu) | Sản phẩm mới |
| 23 | Thiệp trọn gói (khách gửi thông tin, đội làm hộ) | Không có | Thấp |
| 24 | Công cụ nén ảnh cưới miễn phí (SEO) | Không có | Thấp |

Không đưa vào kế hoạch: chép nguyên tên mẫu, nội dung bài hướng dẫn, bảng giá của CineLove.

---

## 3. Giai đoạn

### Giai đoạn 0 – Sửa nợ (1 tuần) — đã làm 2026-12-14

Đã có: module `api/src/feedback` (`POST /feedback`, `GET /feedback/mine`, `GET|PATCH|DELETE /admin/feedback/:id`) + mục
"Góp ý" trong trang quản trị; `api/src/template-favorites` (`GET /template-favorites`, `PUT|DELETE /template-favorites/:key`,
`POST /template-favorites/import`, tự gộp danh sách cũ trong `localStorage`); `GET /invitations/:id/slug-check`,
`PATCH /invitations/:id/slug` + bảng `invitation_slug_aliases` (link cũ tự chuyển sang link mới, giữ `?g=`).
Migration `20261214090000_feedback_favorites_slug_aliases`. Bảng dưới giữ lại để tham khảo.


| Việc | Frontend | Backend | Assets |
|---|---|---|---|
| **Feedback API** (#4) | Trang đã có, nối API thật | Module `api/src/feedback` theo spec ở DASHBOARD.md mục 5; trang quản trị trong `src/features/admin` | – |
| **Mẫu yêu thích theo tài khoản** (#6) | `dashboard/templates` đọc/ghi API, gộp dữ liệu `localStorage` cũ một lần | `TemplateFavorite(userId, templateId)`; `GET/POST/DELETE /templates/:id/favorite`, `GET /templates/favorites` | – |
| **Đổi slug** (#7) | Ô "Đường dẫn" trong `InvitationSettings` (kiểm tra trùng trực tiếp) | `slug` trong `UpdateInvitationDto`, chuẩn hoá không dấu, unique, giữ slug cũ chuyển hướng (`InvitationSlugAlias`) | – |

> Tiến độ 2026-12-24: làm lại **Trang quản trị** trên khung dashboard (`/admin/**`, 18 trang, xem mục cuối DASHBOARD.md): doanh thu thật
> theo ngày và nguồn, hồ sơ người dùng (tặng gói, cộng hạn mức, khoá, xoá), xác nhận / hoàn đơn, đối soát chuyển khoản chưa khớp, rút tiền,
> sửa gói / add-on / món quà, trả lời hỗ trợ và góp ý. Migration `20261224090000_bank_transaction_resolution`. Còn lại: tự xoá tài khoản sau
> 30 ngày, trang đăng ký cộng tác viên cho khách và ghi nhận lượt giới thiệu.

### Giai đoạn 1 – Lõi thiệp cưới (3–4 tuần)

> Tiến độ 2026-12-14: xong khung **Kho mẫu** (#1) và **Trang chi tiết mẫu** (#2): `/templates`, `/templates/[id]`, `/templates/[id]/preview`, lọc/sắp xếp/tìm theo mã, `template_stats` (xem/dùng) + lượt thích. Thông tin mẫu khai báo trong code (`code`, `tier`, `description`, `publishedAt`), không dùng bảng `Template`. Có 2 mẫu cưới (W001 Kỷ vật ngà, W002 Vườn ô liu); còn thiếu 10 mẫu cưới + 3 sinh nhật + 2 sự kiện.
>
> Tiến độ 2026-12-15: xong **Hồ sơ cưới** (#3): `/dashboard/wedding-profile`, `GET/PUT /me/wedding-profile` (bảng `wedding_profiles`), nút "Hồ sơ cưới" trên editor. Mã trong chữ theo kiểu `{khách mời}`: `{cô dâu}`, `{ngày cưới}`, `{giờ lễ 2}`… (viết hoa mã → chữ hoa); thiệp mẫu lưu khuôn trong `bindText`, tiện ích bản đồ/QR chọn nguồn bằng `bindProfile`. Ảnh minh hoạ `empty-wedding-profile` chưa làm.
>
> Tiến độ 2026-12-15: xong **Giới hạn khách mời theo gói** (#8): `Plan.maxGuestsPerInvitation` (Free 10, Basic 100, Premium không giới hạn), chặn 403 ở thêm / nhập khách, `GET /invitations/:id/guests/quota`; khách tự xác nhận qua link chung (`Guest.selfRegistered`) không tính và không bị chặn. Trang khách mời có thanh hạn mức + nhắc nâng cấp; trang Gói và Bảng giá có dòng khách mời.
>
> Tiến độ 2026-12-15: xong **Tiện ích mới** (#9): phong bì `envelope` (vẽ SVG, đổi màu giấy / lót / dấu sáp, nắp lật 3D khi cuộn tới hoặc khi khách chạm), hiệu ứng hạt `particle` (6 loại hạt, bay lên / rơi xuống trong một vùng, không chặn bấm), video nền `canvasSettings.backgroundVideo` (đầu thiệp hoặc phủ cả thiệp, độ rõ; `POST /uploads/videos` MP4/WEBM ≤ 30MB, phát có Range). Không cần ảnh phong bì của mục 6.3 nữa. Chưa làm: hạn mức video theo gói, video nền mẫu có sẵn.
>
> Tiến độ 2026-12-16: xong **Khối mẫu** (#10): 22 khối chia 4 nhóm (Ảnh, Thông tin, Lịch trình, Lời mời), làm lại theo phong cách nhẹ, nhiều khoảng trắng: font Google có dấu tiếng Việt (Josefin Sans cho nhãn, Noto Serif Display cho tên / ngày, Ephesis viết tay, Playfair Display cho đoạn văn), chữ đen + vàng đồng + đỏ rượu, ảnh tràn viền, thẻ lễ nền màu có nút "Xem chỉ đường" theo địa chỉ lễ trong hồ sơ cưới. Hoạ tiết hoa màu nước `decor/floral-{corner,divider,bouquet}.webp` tạo bằng ChatGPT. Khối chèn vào thiệp đã có nội dung thì đổi màu chữ, màu nhấn, font nội dung và kiểu tiện ích theo thiệp; chữ có mã hồ sơ cưới tự điền. Ảnh thu nhỏ khối mới tạm dùng ảnh minh hoạ có sẵn.

| Việc | Frontend | Backend | Assets |
|---|---|---|---|
| **Kho mẫu** (#1) | Thư viện mẫu: chip danh mục, lọc gói, sắp xếp (đề xuất / mới / phổ biến), tìm theo tên + mã mẫu, thẻ có nhãn gói + lượt xem/thích | Thêm `code`, `viewCount`, `useCount`, `likeCount`, `description`, `features Json` cho `Template`; seed danh mục mới | Mỗi mẫu: ảnh nền, khung, hoạ tiết (mục 6.2). Mục tiêu đợt đầu: **12 mẫu cưới + 3 sinh nhật + 2 sự kiện** |
| **Trang chi tiết mẫu** (#2) | Route `/templates/[id]`: xem trước điện thoại + nút xem bản máy tính, "Có trong mẫu này" suy ra từ elements (đếm widget, ảnh, nhạc, intro), 3 bước, mẫu liên quan; SEO metadata | `GET /templates/:id` trả thêm thống kê | – |
| **Hồ sơ cưới** (#3) | Trang `/dashboard/wedding-profile` (`Card` + form antd: cô dâu, chú rể, cha mẹ hai bên, các lễ (tên, giờ, địa điểm, bản đồ), tài khoản mừng); nút "Hồ sơ cưới" trên `EditorHeader` → modal điền vào thiệp (thay `{{groom}}`, `{{bride}}`, `{{date}}`… như `{{guest}}`) | `WeddingProfile` 1–1 với `User`; `GET/PUT /me/wedding-profile` | `empty-wedding-profile` |
| **Giới hạn khách mời theo gói** (#8) | `UsageMeter` "Khách mời" ở trang Khách mời, `Callout` nâng cấp khi chạm giới hạn | `Plan.maxGuestsPerInvitation` (null = không giới hạn), chặn ở `guests.service` | – |
| **Tiện ích mới** (#9) | Phong bì trong thân thiệp (widget `envelope`), video nền (`canvasSettings.backgroundVideo` + độ mờ + cách lấp), hiệu ứng hạt (`particle`); dùng icon có sẵn trong `widgets/` | Upload video (giới hạn dung lượng theo gói) | Ảnh phong bì + lớp nắp (mục 6.3) |
| **Khối mẫu** (#10) | Thêm ~11 khối, chia 4 nhóm trong `BlocksTab` | – | Ảnh thu nhỏ khối (mục 6.1) |

### Giai đoạn 2 – Doanh thu (2–3 tuần)

> Tiến độ 2026-12-16: xong **Trang pháp lý** (#17): `/legal/[slug]` dựng tĩnh, 6 văn bản (điều khoản, bảo mật, thanh toán, hoàn tiền, khiếu nại, thông tin doanh nghiệp) viết theo cách Wedify đang vận hành (gói trả một lần qua VietQR, tim, mừng cưới đi thẳng vào tài khoản chủ thiệp). Nội dung markdown trong `src/features/legal/content/`, thông tin doanh nghiệp điền ở `src/features/legal/company.ts` (còn trống: tên đơn vị, MST, địa chỉ, email, điện thoại — **phải điền và nhờ người có chuyên môn pháp lý duyệt trước khi thu tiền thật**). Link ở chân trang, bảng giá, form thanh toán và form đăng ký.

> Tiến độ 2026-12-16: xong **Cửa hàng Add-on** (#11), trừ nhóm credit AI (làm cùng #12): bảng `addons` (danh mục, giá, nhãn "Phổ biến / Tiết kiệm"; 12 mức mặc định tự nạp khi bảng trống) + `addon_purchases` (chép giá lúc mua), `GET /addons`, `POST /addons/checkout`, `/addons/purchases/*` (mine, chi tiết, huỷ, thanh toán thử). Mã chuyển khoản `WDS…`, SePay tự đối soát như gói. Lượt xem / ảnh / thiệp mua thêm cộng vào `users.bonus*` (giữ khi đổi gói); thời hạn cộng vào gói trả phí còn hạn và hạn lưu các thiệp đã đăng. Trang `/dashboard/addons`, tab "Mua thêm" + lịch sử ở trang Gói, nút "Mua thêm" ở Tổng quan, mục menu. Đồng hồ hạn mức và giới hạn số thiệp tính cả phần mua thêm. Hạn mức ảnh và lượt xem áp dụng từ 2026-12-22 (#107): ảnh khách tải lên vượt mức thì không lưu được (`GET /invitations/:id/image-quota`, ảnh đã có vẫn giữ); hết lượt xem thì thiệp vẫn mở cho khách, chủ thiệp nhận thông báo ở mốc 80% và 100%. Chưa có: trang quản trị danh mục Add-on, ảnh minh hoạ `addon-*`.

> Tiến độ 2026-12-21: xong **Quà theo gói** (#13). Tỉ lệ nhận theo gói đã có từ trước (`plans.giftSharePercent`); đợt này thêm bảng `bank_accounts` (mỗi người một tài khoản nhận tiền: mã VietQR, tên ngân hàng, số tài khoản, chủ tài khoản in hoa không dấu), `GET/PUT/DELETE /wallet/bank-account`; `POST /wallet/withdrawals` bỏ trống `bankInfo` thì rút về tài khoản đã lưu (vẫn chép thông tin vào yêu cầu). Trang Ví có ô "Tài khoản nhận tiền", form rút chỉ còn số tiền. Văn bản **Chính sách quà tặng** `/legal/chinh-sach-qua-tang`, link ở trang Quà tặng và Ví. Sửa kèm: trừ số dư có điều kiện trong giao dịch (hai yêu cầu cùng lúc không rút quá số dư), yêu cầu đã chi trả / đã từ chối không đổi trạng thái được nữa (trước đây đổi từ "Từ chối" sang "Đã thanh toán" thì tiền đã hoàn vẫn được chi), trang quản trị rút tiền hiện đủ số tài khoản và chủ tài khoản. Chưa có: thời hạn chi trả cam kết trong chính sách (cần chốt).

| Việc | Frontend | Backend | Assets |
|---|---|---|---|
| **Cửa hàng Add-on** (#11) | `/dashboard/addons`: 5 nhóm (lượt xem, ảnh, thiệp, thời hạn, credit AI), mỗi nhóm hàng gói chọn được + nhãn "Phổ biến/Tiết kiệm", nút "Mua · giá"; trang Gói thêm tab Add-on + Lịch sử mua; nút "Mua thêm hạn mức" ở Tổng quan | `Addon` (danh mục, giá) + `AddonPurchase`; thanh toán dùng lại luồng SePay (`paymentCode` + webhook) như Subscription; hạn mức = gói + add-on | `addon-views`, `addon-photos`, `addon-time`, `addon-credits` |
| **Credit AI** (#12) | `/dashboard/ai-credits`: số dư, cách nhận theo gói, giá mỗi lần, lịch sử (`DataTable`) | `CreditLedger`; tặng khi lên gói / xác thực email; trừ khi dùng, hoàn khi lỗi. Quyết định: xoá nền đang chạy miễn phí trong trình duyệt → giữ miễn phí, credit dành cho AI phía server (tạo ảnh, giọng đọc) | `ai-credits` |
| **Quà theo gói** (#13) | `Callout` chính sách ở trang Quà tặng; "Tài khoản ngân hàng" lưu sẵn để rút; trang "Chính sách quà tặng" | `Plan.giftSharePercent`; `BankAccount` của user | – |

### Giai đoạn 3 – Hỗ trợ và giữ chân (2 tuần)

> Tiến độ 2026-12-18: xong **Thông báo / Hoạt động** (#5): bảng `notifications` (loại: lời chúc, RSVP, quà, thanh toán, ví), `GET /notifications` (lọc loại, chưa đọc, phân trang), `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `POST /notifications/read-all`. Tạo thông báo khi khách gửi lời chúc / xác nhận tham dự / tặng quà, khi thanh toán gói, Add-on, nạp tim thành công (ghi trong cùng giao dịch nên không trùng khi webhook gọi lại), và khi yêu cầu rút tiền đổi trạng thái. Chuông trên thanh trên có số chưa đọc (hỏi lại mỗi phút), khung 6 thông báo mới nhất; trang `/dashboard/activities` chia nhóm theo ngày, lọc theo loại và chưa đọc, mục "Hoạt động" trong menu. Còn lại: thông báo "trả lời hỗ trợ" làm cùng **Yêu cầu hỗ trợ** (#14).

> Tiến độ 2026-12-18: xong **Yêu cầu hỗ trợ** (#14): bảng `support_tickets` (chủ đề, tiêu đề, thiệp liên quan, trạng thái Chờ hỗ trợ / Đã trả lời / Đã đóng) + `support_messages` (tối đa 3 ảnh mỗi tin). Người dùng: `GET/POST /support/tickets`, `GET /support/tickets/:id`, `POST /support/tickets/:id/messages` (nhắn tiếp thì mở lại yêu cầu), `POST /support/tickets/:id/close`; tối đa 10 yêu cầu chưa đóng. Quản trị: `/admin/support/tickets` (lọc trạng thái, đếm theo trạng thái), trả lời và đổi trạng thái; mỗi câu trả lời tạo thông báo loại `SUPPORT` dẫn về hội thoại. Trang `/dashboard/support` (tab theo trạng thái, hộp tạo yêu cầu), `/dashboard/support/[id]` (hội thoại, gửi kèm ảnh, đóng yêu cầu), mục "Yêu cầu hỗ trợ" trong menu, module "Hỗ trợ" ở trang quản trị. Ảnh minh hoạ `empty-support` đã có (2026-12-18).

> Tiến độ 2026-12-18: xong **Hướng dẫn** (#15), đợt đầu: `/guides` (tìm bài không dấu, 5 nhóm) và `/guides/[slug]` dựng tĩnh, 15 bài viết theo đúng giao diện hiện tại (tạo thiệp, hồ sơ cưới, trình thiết kế, chữ / ảnh / nhạc, tiện ích, khối mẫu và hiệu ứng, xuất bản, link riêng, đường dẫn và thời hạn, tham dự, lời chúc, quà và rút tiền, gói, mua thêm, thông báo và hỗ trợ). Nội dung markdown trong `src/features/guides/content/`, ảnh chụp màn hình thật ở `public/assets/images/guides/` (chụp bằng Chrome headless trên máy, cắt bỏ thanh bên có tên tài khoản). Bộ đọc markdown tách ra `src/features/content/` dùng chung với trang pháp lý, thêm ảnh `![…](…)` và khung mẹo `> …`. Link ở thanh trên trang chủ ("Hướng dẫn"), chân trang và mục "Hỗ trợ" trong menu dashboard. Chưa có: video hướng dẫn, bài cho Video dạm ngõ / LED / Website đặc biệt khi các sản phẩm đó ra mắt.

| Việc | Frontend | Backend | Assets |
|---|---|---|---|
| **Thông báo / Hoạt động** (#5) | Chuông trên thanh trên có số chưa đọc + danh sách; trang `/dashboard/activities` (lọc theo loại) | `Notification(userId, type, refId, readAt)`; tạo khi có lời chúc, quà, RSVP, thanh toán, trả lời hỗ trợ | – (đã có `empty-notifications`) |
| **Yêu cầu hỗ trợ** (#14) | `/dashboard/support`: danh sách + trạng thái, tạo yêu cầu (chủ đề, nội dung, ảnh, chọn thiệp), trang hội thoại; mục "Hỗ trợ" trong menu | `SupportTicket` + `SupportMessage`; admin trả lời trong `src/features/admin` | `empty-support` |
| **Trang pháp lý** (#17) | `/legal/[slug]` dùng chung một layout văn bản; link ở chân trang chủ, bảng giá, form thanh toán | – (nội dung markdown trong repo) | – |
| **Hướng dẫn** (#15) | `/guides` + `/guides/[slug]`: nhóm bài, thời gian đọc, ảnh chụp màn hình Wedify | – (MDX trong repo) | Ảnh chụp màn hình thật của Wedify |
| **Công tắc "Made with Wedify"** (#18) | Trong `ViewerSettingsSections` (tắt được khi gói có `hasWatermarkRemoval`) | Lưu trong `canvasSettings.viewer` | – |

### Giai đoạn 4 – Sản phẩm mới (mỗi sản phẩm 2–4 tuần, làm sau khi giai đoạn 1–2 ổn)

| Việc | Hướng làm | Assets |
|---|---|---|
| **Video dạm ngõ** (#19) | Bộ mẫu cảnh 16:9 (hoa sen, hoa đào, song hỷ…) dựng bằng canvas + chữ tên; xuất MP4 20 giây lặp bằng `MediaRecorder` phía trình duyệt (đợt 1), sau chuyển render server (ffmpeg) nếu cần chất lượng cao; trang danh sách giống "Thiệp online" | Ảnh nền 16:9 4K cho từng mẫu + lớp hoạ tiết chuyển động |
| **Màn hình LED** (#20) | Trang trình chiếu toàn màn hình (`/led/[id]`) chọn tỉ lệ (16:9, 21:9, 32:9, tuỳ chỉnh px), phông nền động (sao rơi, ngân hà, lụa) bằng canvas/WebGL, tên + ngày | Nền tĩnh cho từng phong cách + ảnh minh hoạ danh sách |
| **Website đặc biệt** (#21) | Kho trang tương tác nhỏ (sinh nhật thổi nến, thư xin lỗi, lời tỏ tình…), mỗi trang là một component + form cấu hình | Nhân vật / đồ vật 3D clay cho từng trang |
| **Đối tác studio** (#22) | Khu `/partner`: danh sách khách hàng + thiệp, branding (logo, màu, watermark riêng), bàn giao thiệp cho tài khoản cặp đôi | `Partner` + `PartnerClient`; tách khỏi `AffiliatePartner` hiện có hoặc mở rộng nó |
| Thiệp trọn gói (#23), Thiệp thực tế (#16), Nén ảnh (#24) | Form yêu cầu + trang dịch vụ; trang showcase (thiệp có cờ `isShowcase` do chủ thiệp bật); công cụ nén ảnh chạy trong trình duyệt | Ảnh minh hoạ trang |

> Tiến độ 2026-12-21: xong **Màn hình LED** (#20), đợt đầu. Bảng `led_screens` (tiêu đề, tỉ lệ 16:9 / 21:9 / 32:9 / tuỳ chỉnh, độ phân giải 320–15360 × 120–8640px, phông nền, nội dung JSON), API `GET/POST /led-screens`, `GET/PUT/DELETE /led-screens/:id`, `GET /led-screens/:id/display` công khai (không trả `userId`); tối đa 20 màn hình mỗi tài khoản; màn hình mới lấy sẵn tên và ngày từ hồ sơ cưới. Dashboard `/dashboard/led` (lưới thumbnail, nhân bản, sao chép link, xoá) và `/dashboard/led/[id]` (xem trước trực tiếp đúng tỉ lệ, 9 phông nền vẽ bằng canvas 2D theo các màn LED tiệc cưới phổ biến trên Pinterest: Sân khấu bạc và Kim tuyến vàng (đèn chiếu, kim tuyến rơi, sàn hạt sáng), Rèm đèn, Trời sao, Ngân hà, Hoàng hôn, Rèm nhung (rèm đỏ, diềm, đèn chùm), Lụa đỏ, Hoa rơi; 3 bố cục chữ: viết tay, chữ lồng (hai chữ cái đầu trong vòng tròn, tự lấy từ tên gọi hoặc tự đặt), chữ in có chân; dòng trên / tên / ngày / dòng dưới, màu chữ, màu nhấn, cỡ chữ). Màn hình mới mặc định nền Kim tuyến vàng. Trang trình chiếu `/led/[id]` không cần đăng nhập: nền đen từ lần vẽ đầu, giữ tỉ lệ, phím F / nhấp đúp để toàn màn hình, ẩn nút và con trỏ khi đứng yên, giữ màn hình sáng (Wake Lock), tự cập nhật sau 20 giây khi chủ thiệp sửa. Chữ dùng đơn vị container nên khung xem trước và vách LED 4K giống hệt nhau; canvas giới hạn ~4K điểm ảnh để máy yếu vẫn mượt. Đợt 2 (cùng ngày): phông nền ảnh phía sau chữ. Thư viện 12 ảnh vẽ minh hoạ pastel (cổng hoa hồng, cột trắng trên mây, vòm vườn, mây hồng, bục hồng, ban công mây, đồng hoa hoàng hôn, lối vòm sương, nhà kính hoa cúc, vườn đào bên hồ, sân khấu mây vàng, rừng cột đá) tạo bằng ChatGPT, 1920×1080 WebP ở `public/assets/images/led/` kèm ảnh nhỏ 480×270 ở `thumbs/`; mỗi ảnh có sẵn vị trí, độ rộng, cỡ chữ và màu chữ đậm đặt vào khoảng trống của ảnh (lòng vòm, khoảng trời). Người dùng tải ảnh nền của mình (`/uploads/photos`, tối đa 10MB). Vị trí chữ: kéo khối chữ trên khung xem trước (hít về giữa), thanh trượt ngang / dọc / độ rộng, nút "Về giữa"; khung sau chữ (không / nền sáng / nền tối, mờ kính); hiệu ứng động phủ lên ảnh (kim tuyến, cánh hoa, đốm sáng, không); thanh trượt điểm lấy nét ảnh khi màn LED rộng hơn ảnh. Các trường mới nằm trong `content` JSON nên không cần migration; nội dung cũ tự nhận mặc định. Chưa có: giới hạn theo gói, ảnh minh hoạ `led-screen` cho trạng thái trống, video nền, nhạc nền, trình chiếu nhiều cảnh luân phiên.

> Tiến độ 2026-12-22: xong **Video dạm ngõ** (#19), đợt đầu. Thêm cột `led_screens.kind` (`led` / `video`), dùng chung API và trình sửa với Màn hình LED; dashboard `/dashboard/videos`, tối đa 20 video mỗi tài khoản. Bốn cảnh truyền thống vẽ bằng canvas, dùng được cho cả LED: Song hỷ, Đầm sen, Hoa đào, Đèn lồng. Xuất MP4 H.264 20 giây, 30 hình/giây, Full HD hoặc 4K ngay trong trình duyệt bằng WebCodecs (thay cho `MediaRecorder` để không rớt khung và lặp liền mạch). Chưa làm: giới hạn 3 bản miễn phí theo gói, nhạc trong video, cảnh long phụng, render ở server cho trình duyệt không có WebCodecs.
>
> Tiến độ 2026-12-22 (đợt 2 của #19 và #20): hạn mức 3 video và 3 màn hình cho gói Free, 20 mỗi loại cho gói trả phí (`GET /led-screens/quota?kind=`, chặn khi tạo; bản đã có vẫn dùng được). Trình sửa có tab **Mẫu** (`ledTemplates.ts`: nền + màu + bố cục, giữ tên và ngày), dòng ngày âm lịch tự tính (`src/utils/lunarDate.ts`, múi giờ GMT+7), chữ mẫu nhà trai / nhà gái; màn hình LED thêm tỉ lệ 4:3, 9:16, 3:4. Hai trang giới thiệu công khai `/video-dam-ngo` và `/man-hinh-led-dam-cuoi` (`LedLanding`), "Dùng mẫu" mở dashboard với `?template=`. Ảnh `video-engagement`, `led-screen` đã có.

> Tiến độ 2026-12-22 (đợt 3 của #19 và #20): màn hình LED có **nhiều trang tự chuyển cảnh** (tối đa 8, mỗi trang nền / màu / hiệu ứng / chữ riêng, 3 – 30 giây, chuyển kiểu mờ dần / trượt / phóng / không; trang đầu là chính màn hình, các trang sau ở `content.pages`, đọc và sửa qua `ledPages.ts`). **Tải MP4 cho LED**: đúng độ phân giải màn hình (cạnh dài tối đa 3840 px), đủ các trang và chuyển cảnh, có cả hiệu ứng hạt tsParticles. **Nâng cấp lẻ** từng video / màn hình: Add-on `VIDEO_UPGRADE`, `LED_UPGRADE` (29.000đ, sửa giá ở bảng `addons`), bản đã nâng cấp (`led_screens.upgradedAt`) không tính vào hạn mức gói.

> Tiến độ 2026-12-23 (đợt 4 của #20): **cảnh nhiều lớp**, dùng được cho cả LED và video. Ba cảnh giấy cắt lớp vẽ hoàn toàn bằng code (`ledPaperScenes.ts`: sen hồng, đỏ vàng, đêm trăng); hai cảnh mây minh hoạ phẳng cũng bằng code (`ledCloudScenes.ts`: Mây kẹo hồng, Biển mây xanh); cảnh Đêm trăng quạt lụa (`ledFanScene.ts`: vòng hồi văn, sóng vảy cá vẽ bằng code, trời núi và quạt là ảnh); bốn cảnh ghép ảnh trong suốt theo chiều sâu (`ledLayeredScenes.ts`: Vườn cổ tích, Đồi cỏ trên mây, Vườn thiên nga, Vườn nắng); mười không gian cưới kiểu ảnh chụp cũng trong file đó (khoá `natural`: hai bên khác nhau, vải và hoa lay theo gió, hạt phim, không tia sáng hay lấp lánh): Lễ cưới trong vườn, Lễ cưới bên biển, Tiệc tối dây đèn, Sảnh rèm lụa, Nhà kính hoa, Lễ gia tiên, Nhà nguyện đá, Sân nhà cổ Hội An, Sảnh tiệc hồng, Lễ cưới boho; ảnh tự tạo bằng ChatGPT ở `public/assets/images/led/layers/`. Hai kiểu **chữ nổi 3D** (`metal`, `puffy` trong `LedTextInk`), 20 mẫu chia ba nhóm "Không gian cưới", "Á Đông" và "Cổ tích". Mỗi mẫu có kiểu chữ riêng theo cảnh (`LedDress` trong `ledTemplates.ts`), **tối đa hai font một mẫu** (dòng "Lễ thành hôn" và hàng tên cùng một nét chữ, ngày và lời cảm ơn dùng font thứ hai; đều là font mở có dấu tiếng Việt): Á Đông dùng Viaoda Libre, tên nằm trong vầng tròn; biển canh trái đối trọng với cổng gỗ; tiệc tối chữ đèn neon; sảnh lụa chữ đồng; tên dài tự xuống hai hàng. Các mẫu và nền động trước đó đã gỡ khỏi trình sửa, trang LED và trang video; phần vẽ và khoá `theme` trong API vẫn giữ để bản đã lưu chiếu đúng. Cảnh có ảnh phải trả về `ready` để ảnh thu nhỏ và file MP4 chờ tải xong. Mục **Ảnh nền** (tải ảnh lên, thư viện 12 ảnh) đã bỏ khỏi trình sửa, chỉ còn Nền động; bản đã lưu dùng ảnh nền vẫn chiếu và xuất MP4 như cũ.

> Tiến độ 2026-12-22 (đợt 4 của #19 và #20): file MP4 có **nhạc** (AAC, `videoMusic.ts`: chọn giây bắt đầu, lặp hình cho đủ khoảng 1 hoặc 3 phút, vào và tắt êm) và **chuyển động của chữ** (`textLayer.ts` đọc thẳng CSS animation nên khớp lúc trình chiếu); cả hai tắt được trong hộp thoại tải. Video dạm ngõ có thêm tab Âm nhạc, hiệu ứng chữ và các hiệu ứng hạt. Nhạc thư viện đọc qua `/media/library/*` (rewrites trong `next.config.ts`). Chưa làm: cảnh long phụng, render ở server cho trình duyệt không có WebCodecs, thay nhạc mẫu SoundHelix trong `src/constants/music.ts` bằng nhạc thật có bản quyền.

---

## 4. Thứ tự đề xuất

1. Giai đoạn 0 (Feedback, Yêu thích, Slug) – nhỏ, gỡ lỗi đang thấy.
2. **Kho mẫu + trang chi tiết mẫu** – chênh lệch lớn nhất; cũng là nơi tốn assets nhiều nhất.
3. Hồ sơ cưới → giới hạn khách mời → tiện ích mới → khối mẫu.
4. Trang pháp lý (trước khi bật thanh toán thật) → Add-on → Credit AI → Quà theo gói.
5. Thông báo → Hỗ trợ → Hướng dẫn.
6. Video dạm ngõ / LED / Website đặc biệt / Đối tác: từng sản phẩm một, mỗi sản phẩm có mô tả riêng trước khi làm.

Mỗi trang xong phải: chạy với API thật, đủ trạng thái đang tải / lỗi / trống / có dữ liệu, thử ở 1440px và 375px,
`npm run typecheck` + `npm run lint` + `npm run build` qua.

---

## 5. Cần quyết định trước khi làm

- **Mẫu thiệp**: ai thiết kế bố cục (đội thiết kế hay dựng từ `templateBuilder.ts`)? Số mẫu đợt đầu?
- **Credit AI**: có bán credit không, khi xoá nền hiện đang miễn phí phía trình duyệt?
- ~~**Tỉ lệ quà theo gói**~~: đã chốt 2026-12-18 — Free 0%, Basic 70%, Premium 90%, tính theo gói lúc đổi tim ra tiền.
- **Video dạm ngõ**: render ở trình duyệt (rẻ, chất lượng phụ thuộc máy) hay server (cần hàng đợi + ffmpeg trên server tự host)?
- **Thông tin doanh nghiệp** cho trang pháp lý.

---

## 6. Assets cần tạo bằng ChatGPT

Quy trình: tạo 1024×1024 (hoặc khung ghi bên dưới) → tách nền → cắt viền → xuất `.webp`
(512×512 với minh hoạ, đúng khung với ảnh nền) bằng `sharp` như `scripts/intro-images.mjs`.
Mọi prompt bắt đầu bằng phần phong cách chung để đồng bộ với ảnh hiện có:

> 3D clay render, soft glossy finish, cobalt blue (#3B4CE0), lavender and warm cream palette, 3/4 view,
> soft studio lighting, transparent background, centered, no text, no logo.

### 6.1 Minh hoạ giao diện (512×512, `public/assets/images/dashboard/`)

| Tên file | Nội dung | Dùng ở |
|---|---|---|
| `empty-wedding-profile` | Cuốn sổ bìa cứng có hai nhẫn cưới và dải ruy băng | Hồ sơ cưới – chưa có |
| `empty-support` | Tai nghe hỗ trợ cạnh bong bóng chat có dấu hỏi | Hỗ trợ – trống |
| `empty-activities` | Dòng thời gian / danh sách có trái tim, quà, dấu tích | Hoạt động – trống |
| `addon-views` | Con mắt cách điệu với dấu cộng | Add-on lượt xem |
| `addon-photos` | Xấp ảnh polaroid với dấu cộng | Add-on ảnh |
| `addon-time` | Đồng hồ cát có trái tim | Add-on thời hạn |
| `addon-credits` | Ngôi sao lấp lánh / chip AI có tia sáng | Add-on credit, trang Credit AI |
| `video-engagement` | TV nhỏ chiếu hoa sen và chữ hỷ | Video dạm ngõ – trống, trang giới thiệu, trang chủ (đã có) |
| `led-screen` | Màn hình sân khấu với sao rơi | Màn hình LED – trống, trang giới thiệu, trang chủ (đã có) |
| `special-website` | Trình duyệt mở có bánh sinh nhật / trái tim | Website đặc biệt – trống |
| `partner-studio` | Máy ảnh + cặp hồ sơ | Đối tác |

### 6.2 Tài nguyên mẫu thiệp (`public/assets/images/templates/<mã-mẫu>/`)

Mỗi mẫu cần: nền giấy (600×n, lặp dọc), 2–4 khung ảnh / hoạ tiết góc nền trong suốt, 1–2 hoạ tiết trang trí,
ảnh minh hoạ cặp đôi mẫu (ảnh mẫu do AI tạo, không dùng ảnh người thật). Đề xuất 12 chủ đề cưới:
ngà kem cổ điển (đã có), xanh olive tối giản, đỏ son song hỷ, hoa sen, mùa thu lá phong, biển xanh, tạp chí đen trắng,
màu nước pastel, vintage polaroid, hoa cẩm tú cầu, sang trọng đen–vàng, Hàn Quốc tối giản. Thêm 3 sinh nhật, 2 sự kiện.

### 6.3 Tiện ích và sản phẩm mới

| Tên | Khung | Ghi chú |
|---|---|---|
| Phong bì trong thân thiệp: thân + nắp tách lớp | 1200×900, nền trong suốt | Nhờ ChatGPT tạo bản có nắp và bản đã xoá nắp như cách làm cổng ảnh |
| Khối mẫu mới (~11 ảnh thu nhỏ) | 512×512 | Cùng phong cách `public/assets/images/blocks/*` |
| Nền video dạm ngõ (hoa sen, hoa đào, song hỷ, long phụng) | 3840×2160 | Để trống vùng giữa cho chữ |
| Nền LED (sao rơi, ngân hà, lụa) | 3840×1080 và 3840×2160 | Tối, ít chi tiết ở giữa |
