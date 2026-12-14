-- Dang ky goi qua chuyen khoan: ma doi soat + thoi diem thanh toan
ALTER TABLE `subscriptions`
    ADD COLUMN `paymentCode` VARCHAR(191) NULL,
    ADD COLUMN `paidAt` DATETIME(3) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `subscriptions_paymentCode_key` ON `subscriptions`(`paymentCode`);

-- CreateIndex
CREATE INDEX `subscriptions_userId_createdAt_idx` ON `subscriptions`(`userId`, `createdAt`);
