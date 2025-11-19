/*
  Warnings:

  - A unique constraint covering the columns `[orderId]` on the table `Donation` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `donation` ADD COLUMN `orderId` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Donation_orderId_key` ON `Donation`(`orderId`);

-- RenameIndex
ALTER TABLE `donation` RENAME INDEX `Donation_campaignId_fkey` TO `Donation_campaignId_idx`;

-- RenameIndex
ALTER TABLE `donation` RENAME INDEX `Donation_userId_fkey` TO `Donation_userId_idx`;
