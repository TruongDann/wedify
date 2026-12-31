-- Thư viện nhạc nền dùng chung cho trình sửa thiệp và màn hình LED
CREATE TABLE `music_tracks` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `artist` VARCHAR(120) NOT NULL,
    `category` ENUM('INTERNATIONAL', 'VPOP', 'INSTRUMENTAL') NOT NULL,
    `file` VARCHAR(191) NOT NULL,
    `duration` INTEGER NOT NULL,
    `license` VARCHAR(300) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `music_tracks_isActive_name_idx`(`isActive`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
