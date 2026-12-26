-- Nâng cấp lẻ từng video / màn hình LED: bản đã nâng cấp không tính vào hạn mức của gói
ALTER TABLE `led_screens` ADD COLUMN `upgradedAt` DATETIME(3) NULL;

-- AlterTable
ALTER TABLE `addons` MODIFY `kind` ENUM('VIEWS', 'IMAGES', 'INVITATIONS', 'MONTHS', 'VIDEO_UPGRADE', 'LED_UPGRADE') NOT NULL;

-- AlterTable
ALTER TABLE `addon_purchases` ADD COLUMN `ledScreenId` VARCHAR(191) NULL,
    MODIFY `kind` ENUM('VIEWS', 'IMAGES', 'INVITATIONS', 'MONTHS', 'VIDEO_UPGRADE', 'LED_UPGRADE') NOT NULL;

-- AddForeignKey
ALTER TABLE `addon_purchases` ADD CONSTRAINT `addon_purchases_ledScreenId_fkey` FOREIGN KEY (`ledScreenId`) REFERENCES `led_screens`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
