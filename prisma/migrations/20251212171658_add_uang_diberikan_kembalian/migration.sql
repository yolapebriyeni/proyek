-- AlterTable
ALTER TABLE `transaksi` ADD COLUMN `uang_diberikan` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `uang_kembalian` DECIMAL(12, 2) NOT NULL DEFAULT 0;
