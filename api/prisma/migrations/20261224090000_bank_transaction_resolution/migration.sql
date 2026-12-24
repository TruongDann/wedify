-- Đối soát tay ở trang quản trị: giao dịch đã xử lý không còn nằm trong danh sách cần đối soát
ALTER TABLE `bank_transactions` ADD COLUMN `resolvedAt` DATETIME(3) NULL,
    ADD COLUMN `resolvedNote` VARCHAR(255) NULL;
