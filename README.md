# Wedify — Nền tảng tạo thiệp cưới online

Dự án gồm 2 phần tách biệt:

- **`api/`** — Backend NestJS + Prisma + MySQL, cung cấp toàn bộ REST API (Auth, Invitations,
  Guests, RSVP, Wishes, Gifts/Wallet, Affiliates, Admin...). Xem chi tiết SRS đã khảo sát để biết
  toàn bộ yêu cầu chức năng.
- **(thư mục gốc)** — Frontend Next.js (editor kéo-thả thiệp cưới bằng Konva), gọi API qua
  `src/lib/api.ts` (biến `NEXT_PUBLIC_API_URL`).

## 1. Chạy Backend API

```bash
cd api
cp .env.example .env   # sửa DATABASE_URL trỏ vào MySQL 8 thật, và đổi JWT_ACCESS_SECRET/JWT_REFRESH_SECRET
npm install
npm run db:migrate     # tạo bảng trong DB
npm run db:seed        # nạp 3 gói dịch vụ và quản trị viên đầu tiên (SEED_ADMIN_* trong .env)
npm run start:dev
```

Mặc định API chạy tại `http://localhost:4000/api/v1`, Swagger docs tại
`http://localhost:4000/api/docs`.

**Postman collection đầy đủ**: import CẢ 2 file trong `api/postman/`:
- `Wedify-API.postman_collection.json` (50 request, 11 nhóm: Auth, Users, Plans, Templates,
  Invitations, Guests, RSVP, Wishes, Gifts, Wallet & Withdrawals, Affiliates)
- `Wedify-Local.postman_environment.json` (toàn bộ biến: `baseUrl`, `accessToken`,
  `adminAccessToken`, `invitationId`, `guestToken`...)

Sau khi import, **nhớ chọn Environment "Wedify - Local"** ở dropdown góc trên phải Postman
(mặc định Postman để "No Environment" — quên chọn thì `{{baseUrl}}` sẽ không có giá trị và mọi
request lỗi). Các request Register/Login/Create Invitation/Create Guest... tự động lưu
`accessToken`/`invitationId`/`guestToken`... vào Environment (không phải Collection Variables)
để chạy nối tiếp nhau không cần copy tay — xem chúng ở tab Environment thay vì tab Variables của
collection. Xem mô tả collection (phần "Overview" khi import) để biết thứ tự chạy khuyến nghị,
đặc biệt cách tạo user Admin để test nhóm Admin.

Các script hữu ích khác trong `api/`:
- `npm run db:studio` — mở Prisma Studio để xem/sửa dữ liệu trực quan.
- `npm run build` — build ra `dist/` (chạy `node dist/src/main.js` để start bản build).

## 2. Chạy Frontend (Next.js)

```bash
cp .env.example .env.local   # chỉnh NEXT_PUBLIC_API_URL nếu API chạy ở địa chỉ khác
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

Bài viết ở `/blog` soạn trong WordPress: xem [`wordpress/README.md`](wordpress/README.md). Không nối WordPress thì trang vẫn chạy, `/blog` trống.

## Kiến trúc tổng quan

```
wedify/
├── src/app/admin/           # Route Admin trong cùng Next.js frontend
├── src/features/admin/      # Menu, kiểu dữ liệu và mảnh giao diện riêng của Admin (khung dùng chung với dashboard)
├── api/                     # NestJS + Prisma + MySQL
│   ├── prisma/schema.prisma # Toàn bộ data model: User, Plan, Invitation, Guest, Rsvp, Wish,
│   │                        # Gift, Wallet, Withdrawal, AffiliatePartner...
│   ├── prisma/seed.ts       # Seed 3 gói Free/Basic/Premium
│   └── src/
│       ├── auth/            # Đăng ký/đăng nhập email + JWT access+refresh, guard JWT/Role
│       ├── invitations/      # CRUD thiệp, publish, chia sẻ quyền quản lý (collaborator)
│       ├── guests/           # Cá nhân hóa link khách mời (unique token/khách)
│       ├── rsvp/             # Xác nhận tham dự + thống kê cho Host
│       ├── wishes/           # Lời chúc (guestbook) + duyệt/ẩn
│       ├── gifts/            # Quà mừng (QR ngân hàng thủ công + webhook quà ảo - STUB, xem TODO)
│       ├── wallets/          # Ví + yêu cầu rút tiền (duyệt bởi Admin)
│       ├── affiliates/       # Chương trình tiếp thị liên kết
│       ├── users/, plans/, templates/  # Quản trị (Admin Panel dùng RolesGuard)
│       └── prisma/           # PrismaService/PrismaModule dùng chung
└── src/                      # Frontend Next.js (App Router) - editor Konva, gọi API qua lib/api.ts
```

### Cấu trúc `src/` (frontend)

```
src/
├── app/              # Chỉ khai báo route (page/layout) của App Router
├── features/         # Code theo tính năng — mỗi feature tự chứa components/hooks/utils
│   ├── editor/       # Trình chỉnh sửa thiệp: components, elements (Konva), panels, shared, hooks, store (zustand), widgets
│   ├── card/         # Hiển thị thiệp bằng HTML (trang xem/preview): components, utils, context
│   ├── invitation/   # Trang thiệp công khai, bìa thiệp, quà mừng
│   ├── dashboard/    # Thành phần riêng của dashboard người dùng
│   ├── blog/         # Trang /blog, dữ liệu lấy từ WordPress
│   ├── seo/          # Dữ liệu có cấu trúc (JSON-LD); metadata dùng `pageMetadata` ở lib/site.ts
│   └── admin/        # Khu quản trị (route ở src/app/admin)
├── components/ui/    # UI dùng chung, không gắn với feature nào
├── lib/              # Hạ tầng: API client, auth, storage, upload, worker
├── utils/            # Hàm thuần dùng chung (màu, hình học, font, text…)
├── constants/        # Hằng số (font, màu, theme, stock…)
├── data/             # Dữ liệu tĩnh: mẫu thiệp, block, text template
└── types/            # Kiểu dữ liệu dùng chung
```

Quy ước: `app/` không chứa component; feature được import feature khác qua alias `@/features/...`; code dùng ở ≥ 2 feature đặt ở `components/ui`, `lib`, `utils`.

Admin dùng chung Next.js app và package với frontend, truy cập tại `http://localhost:3000/admin`.
Đăng nhập ở `/login` bằng tài khoản có `role: ADMIN`; khung trang, thành phần và cách tải dữ liệu là của dashboard
(xem mục cuối [`DASHBOARD.md`](DASHBOARD.md)).

## Việc còn phải làm trước khi lên production

- **Gifts/Wallet (`api/src/gifts/payments-webhook.controller.ts`)**: đây mới là khung/stub —
  chưa nối cổng thanh toán thật (VNPay/Momo/PayOS) và chưa xác minh chữ ký webhook. Đây là phần
  SRS tự đánh giá rủi ro/compliance cao nhất, cần làm cẩn thận trước khi cho tiền thật chạy qua.
- **Quên mật khẩu (`AuthService.forgotPassword`)**: hiện chỉ log token ra console, chưa gửi email
  thật — cần nối SMTP/SendGrid/SES khi có thông tin nhà cung cấp email.
- **Import khách hàng loạt** (`POST /invitations/:id/guests/bulk`): backend chỉ nhận mảng JSON,
  việc đọc file Excel/CSV cần làm ở frontend trước khi gửi lên.
- **Quản trị viên đầu tiên**: seed tạo từ `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` khi DB chưa có quản trị viên (trên máy chủ đặt
  trong `api.env`; bỏ trống mật khẩu thì xem log lần chạy đầu), hoặc đổi `role` trong DB. Seed không bao giờ đổi mật khẩu
  của tài khoản đã có. Sau đó cấp quyền cho người khác ở `/admin/users` (mặc định đăng ký luôn là `HOST`).
