-- AlterTable
ALTER TABLE `plans` ADD COLUMN `maxGuestsPerInvitation` INTEGER NULL;

-- AlterTable
ALTER TABLE `guests` ADD COLUMN `selfRegistered` BOOLEAN NOT NULL DEFAULT false;


-- Giới hạn khách mời theo gói: Free 10, Basic 100, Premium không giới hạn
UPDATE `plans` SET `maxGuestsPerInvitation` = 10 WHERE `tier` = 'FREE';
UPDATE `plans` SET `maxGuestsPerInvitation` = 100 WHERE `tier` = 'BASIC';
