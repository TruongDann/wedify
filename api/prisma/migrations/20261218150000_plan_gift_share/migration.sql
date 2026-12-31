-- AlterTable
ALTER TABLE `plans` ADD COLUMN `giftSharePercent` INTEGER NOT NULL DEFAULT 70;

-- Ti le nhan qua tim theo goi: Free 0%, Basic 70%, Premium 90%
UPDATE `plans` SET `giftSharePercent` = 0 WHERE `tier` = 'FREE';
UPDATE `plans` SET `giftSharePercent` = 70 WHERE `tier` = 'BASIC';
UPDATE `plans` SET `giftSharePercent` = 90 WHERE `tier` = 'PREMIUM';
