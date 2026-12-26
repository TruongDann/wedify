-- AlterTable: màn hình LED và video dạm ngõ dùng chung bảng, phân biệt bằng kind
ALTER TABLE `led_screens` ADD COLUMN `kind` VARCHAR(10) NOT NULL DEFAULT 'led';

-- Tạo index mới trước khi bỏ index cũ (khoá ngoại userId cần một index bắt đầu bằng userId)
CREATE INDEX `led_screens_userId_kind_updatedAt_idx` ON `led_screens`(`userId`, `kind`, `updatedAt`);
DROP INDEX `led_screens_userId_updatedAt_idx` ON `led_screens`;
