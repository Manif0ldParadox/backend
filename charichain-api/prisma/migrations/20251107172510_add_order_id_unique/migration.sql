/*
  Warnings:

  - You are about to alter the column `paymentStatus` on the `donation` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Enum(EnumId(2))`.

*/
-- AlterTable
ALTER TABLE `donation` MODIFY `paymentStatus` ENUM('PENDING', 'SETTLEMENT', 'FAILED') NOT NULL DEFAULT 'PENDING';
