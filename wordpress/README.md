# Blog bằng WordPress

Bài viết soạn, chấm điểm SEO và lên lịch trong WordPress; người đọc xem ở `<website>/blog` với giao diện của Wedify.
Người đọc và công cụ tìm kiếm không thấy trang nào của WordPress: mọi trang công khai của nó chuyển (301) sang website.

```
WordPress (wp-admin, Rank Math) ──REST, khoá chung──> Next.js /blog, sitemap, RSS
        └── đăng / sửa / gỡ bài ──POST /api/blog/revalidate──> xoá bản lưu, lần mở kế tiếp thấy bản mới
```

## Chạy trên máy

Cần PHP 8.1 trở lên có `pdo_sqlite`, và một thư mục WordPress có sẵn hai plugin `sqlite-database-integration`,
`seo-by-rank-math`. Script chỉ đọc thư mục đó, chép mã sang `wordpress/local/site` và tạo cơ sở dữ liệu mới (SQLite).

```bash
php wordpress/local/setup.php "<thư mục WordPress có sẵn>"
npm run wordpress        # http://localhost:18190/wp-admin/, đăng nhập: wordpress/local/dang-nhap.txt
npm run dev              # http://localhost:3000/blog
```

Script tự thêm `WORDPRESS_URL`, `WORDPRESS_SECRET`, `NEXT_PUBLIC_BLOG_ENABLED` vào `.env.local`. Chạy lại không mất bài.

## Đưa lên máy chủ

WordPress đặt ở đâu cũng được (hosting hoặc cùng máy chủ), miễn máy chủ web gọi tới được. Nên dùng tên miền phụ, vd. `cms.wedify.vn`.

1. Cài WordPress và plugin Rank Math SEO.
2. Chép `wordpress/mu-plugins/*` vào `wp-content/mu-plugins/`.
3. Thêm vào `wp-config.php` (khoá tạo bằng `openssl rand -hex 32`):

   ```php
   define( 'WEDIFY_URL', 'https://wedify.vn' );
   define( 'WEDIFY_SECRET', '<khoá>' );
   ```

4. Chạy `wp eval-file configure.php` (file ở `wordpress/local/`), hoặc chỉnh tay: đường dẫn tĩnh `/blog/%postname%`,
   đường dẫn chuyên mục `blog/category`, Rank Math → Cài đặt chung → Khác → bật **Headless CMS Support**.
5. Phía website: đặt `WORDPRESS_URL`, `WORDPRESS_SECRET` (trùng khoá trên) trong `.env` của máy chủ hoặc trên Vercel,
   rồi build với `NEXT_PUBLIC_BLOG_ENABLED=true` để hiện link Blog trên menu
   (`npm run deploy:server -- -BlogEnabled true`, hoặc biến `SELFHOST_BLOG_ENABLED` của GitHub Actions).

`NEXT_PUBLIC_SITE_URL` phải là địa chỉ đang chạy thật của website, vì canonical, sitemap và ảnh chia sẻ dùng nó.

## Viết bài

- **Tiêu đề, mô tả, ảnh chia sẻ, noindex:** chỉnh trong ô Rank Math của bài. Để trống thì lấy tên bài và mô tả ngắn.
- **Ảnh đại diện:** ảnh ngang, từ 1200×800, có chữ thay thế. **Tiêu đề trong bài:** dùng Heading 2 và 3; từ ba mục trở lên thì trang tự có mục lục.
- **Xem trước:** nút "Xem trước" mở bản nháp trên website. Link dùng được 12 giờ, ai có link đều xem được.
- **Đổi đường dẫn bài đã đăng:** địa chỉ cũ tự chuyển sang địa chỉ mới. Chuyển hướng tạo trong Rank Math cũng có tác dụng với `/blog/...`.
- Mã nhúng (script, form) bị bỏ khi hiển thị; video YouTube và Vimeo thì giữ.

Đọc dữ liệu từ WordPress nằm ở `src/features/blog/wordpress.ts`, lọc HTML ở `content.ts`, SEO ở `seo.ts`.
