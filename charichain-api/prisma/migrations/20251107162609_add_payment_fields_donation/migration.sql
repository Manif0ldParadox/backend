/*
  Warnings:

  - You are about to alter the column `paymentStatus` on the `donation` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(0))` to `VarChar(191)`.

*/
-- AlterTable
ALTER TABLE `donation` ADD COLUMN `paymentMethod` VARCHAR(191) NOT NULL DEFAULT 'QRIS',
    ADD COLUMN `qrisUrl` VARCHAR(191) NULL,
    ADD COLUMN `redirectUrl` VARCHAR(191) NULL,
    MODIFY `paymentStatus` VARCHAR(191) NOT NULL DEFAULT 'PENDING';
