-- AlterTable
ALTER TABLE `donation` ADD COLUMN `chainNetwork` VARCHAR(191) NULL,
    ADD COLUMN `chainRecordId` INTEGER NULL;
