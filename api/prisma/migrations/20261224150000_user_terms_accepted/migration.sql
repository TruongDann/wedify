-- Thời điểm người dùng tự tích đồng ý điều khoản và chính sách bảo mật (null: tài khoản có từ trước)
ALTER TABLE `users` ADD COLUMN `termsAcceptedAt` DATETIME(3) NULL;
