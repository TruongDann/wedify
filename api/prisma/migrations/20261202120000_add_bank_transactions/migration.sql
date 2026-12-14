-- CreateTable
CREATE TABLE `bank_transactions` (
    `id` VARCHAR(191) NOT NULL,
    `provider` VARCHAR(191) NOT NULL,
    `providerTxnId` VARCHAR(191) NOT NULL,
    `gateway` VARCHAR(191) NULL,
    `accountNumber` VARCHAR(191) NULL,
    `amount` INTEGER NOT NULL,
    `content` TEXT NOT NULL,
    `referenceCode` VARCHAR(191) NULL,
    `transactionDate` VARCHAR(191) NULL,
    `paymentCode` VARCHAR(191) NULL,
    `matchedType` VARCHAR(191) NULL,
    `matchedId` VARCHAR(191) NULL,
    `status` ENUM('MATCHED', 'ALREADY_PAID', 'UNDERPAID', 'UNMATCHED', 'NEEDS_REVIEW') NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `bank_transactions_status_createdAt_idx`(`status`, `createdAt`),
    UNIQUE INDEX `bank_transactions_provider_providerTxnId_key`(`provider`, `providerTxnId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

