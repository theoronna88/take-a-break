/*
  Warnings:

  - Made the column `dataFim` on table `PeriodoAquisitivo` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "PeriodoAquisitivo" ALTER COLUMN "dataFim" SET NOT NULL;
