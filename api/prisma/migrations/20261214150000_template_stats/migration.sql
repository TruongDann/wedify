-- CreateTable
CREATE TABLE `template_stats` (
    `templateKey` VARCHAR(100) NOT NULL,
    `viewCount` INTEGER NOT NULL DEFAULT 0,
    `useCount` INTEGER NOT NULL DEFAULT 0,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`templateKey`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `template_favorites_templateKey_idx` ON `template_favorites`(`templateKey`);

