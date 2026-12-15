-- CreateTable
CREATE TABLE `wedding_profiles` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `brideName` VARCHAR(100) NOT NULL DEFAULT '',
    `groomName` VARCHAR(100) NOT NULL DEFAULT '',
    `brideFather` VARCHAR(100) NOT NULL DEFAULT '',
    `brideMother` VARCHAR(100) NOT NULL DEFAULT '',
    `groomFather` VARCHAR(100) NOT NULL DEFAULT '',
    `groomMother` VARCHAR(100) NOT NULL DEFAULT '',
    `weddingDate` VARCHAR(16) NOT NULL DEFAULT '',
    `ceremonies` JSON NULL,
    `giftAccounts` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `wedding_profiles_userId_key`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `wedding_profiles` ADD CONSTRAINT `wedding_profiles_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

