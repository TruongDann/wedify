-- AlterTable
ALTER TABLE `gifts` ADD COLUMN `giftItemId` VARCHAR(191) NULL,
    ADD COLUMN `hearts` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `message` TEXT NULL,
    ADD COLUMN `senderName` VARCHAR(191) NULL,
    ADD COLUMN `senderUserId` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `guests` ADD COLUMN `email` VARCHAR(191) NULL,
    ADD COLUMN `group` ENUM('FAMILY', 'FRIEND', 'COLLEAGUE', 'OTHER') NOT NULL DEFAULT 'OTHER',
    ADD COLUMN `note` TEXT NULL;

-- AlterTable
ALTER TABLE `invitations` ADD COLUMN `profileJson` JSON NOT NULL;

-- AlterTable
ALTER TABLE `wallets` ADD COLUMN `heartBalance` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `receivedHearts` INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `wishes` ADD COLUMN `giftCode` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `components` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `category` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `tier` ENUM('FREE', 'BASIC', 'PREMIUM') NOT NULL DEFAULT 'FREE',
    `thumbnailUrl` VARCHAR(191) NULL,
    `configJson` JSON NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `components_tier_idx`(`tier`),
    INDEX `components_category_idx`(`category`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `gift_items` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `emoji` VARCHAR(191) NOT NULL,
    `heartPrice` INTEGER NOT NULL,
    `animationType` VARCHAR(191) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `gift_items_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `heart_topups` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `hearts` INTEGER NOT NULL,
    `amountVnd` INTEGER NOT NULL,
    `paymentCode` VARCHAR(191) NOT NULL,
    `status` ENUM('PENDING', 'PAID', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `paidAt` DATETIME(3) NULL,

    UNIQUE INDEX `heart_topups_paymentCode_key`(`paymentCode`),
    INDEX `heart_topups_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `heart_transactions` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `kind` ENUM('TOPUP', 'GIFT_SENT', 'GIFT_RECEIVED', 'EXCHANGE') NOT NULL,
    `hearts` INTEGER NOT NULL,
    `vndAmount` INTEGER NOT NULL DEFAULT 0,
    `refId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `heart_transactions_userId_createdAt_idx`(`userId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `gifts_senderUserId_idx` ON `gifts`(`senderUserId`);

-- AddForeignKey
ALTER TABLE `gifts` ADD CONSTRAINT `gifts_giftItemId_fkey` FOREIGN KEY (`giftItemId`) REFERENCES `gift_items`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `heart_topups` ADD CONSTRAINT `heart_topups_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

