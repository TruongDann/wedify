-- AlterTable
ALTER TABLE `users` ADD COLUMN `deletionRequestedAt` DATETIME(3) NULL;

-- AlterTable
ALTER TABLE `sessions` ADD COLUMN `userAgent` VARCHAR(512) NULL,
    ADD COLUMN `ipAddress` VARCHAR(64) NULL,
    ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `lastActiveAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- CreateIndex
CREATE INDEX `sessions_userId_lastActiveAt_idx` ON `sessions`(`userId`, `lastActiveAt`);
