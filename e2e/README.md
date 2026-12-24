# Test tự động (Playwright)

```powershell
npm run test:e2e
```

Lần đầu trên máy mới: `npx playwright install chromium`. Cần MySQL đang chạy như lúc dev.

Lệnh trên tự dựng môi trường riêng, không đụng tới bản đang dev:

| | Dev | Test |
|---|---|---|
| Web | 3000, `.next` | 3100, `.next-e2e` |
| API | 4000, `api/dist` | 4100, `api/dist-e2e` |
| DB | theo `api/.env` | cùng máy chủ, tên thêm `_e2e` (hoặc `E2E_DATABASE_URL`) |

Mạng ngoài bị chặn (ảnh ngoài thay bằng ảnh trơn). Mỗi test tự tạo tài khoản và thiệp mới.

## Có gì

| Project | Nội dung |
|---|---|
| `desktop`, `mobile` | Chức năng: đăng ký, đăng nhập, dashboard, editor, thiệp của khách, quyền truy cập API, link hỏng |
| `responsive` | Mọi trang ở 6 bề ngang 320–1920px: cuộn ngang, nút khuất mép, chữ nút bị cắt, ảnh hỏng, lỗi console. Kèm a11y (WCAG 2.2 AA) ở 390px |
| `visual` | So ảnh chụp 10 trang × 3 cỡ với ảnh chuẩn (chỉ trên Windows) |

## Lệnh hay dùng

- Một phần: `npx playwright test --project=mobile`, `npx playwright test auth`, `npx playwright test -g "lời chúc"`
- Xem báo cáo: `npx playwright show-report`
- Chỉ sửa file test, không build lại web: đặt `$env:E2E_SKIP_BUILD=1`
- Đổi giao diện có chủ ý: `npm run test:e2e:update`, xem lại ảnh trong `ui/visual.spec.ts-snapshots/` rồi commit
- Ghi trace để dò lỗi: thêm `--trace=on`

Thêm trang mới thì thêm vào `support/pages.ts`, trang đó tự có test responsive và a11y.
