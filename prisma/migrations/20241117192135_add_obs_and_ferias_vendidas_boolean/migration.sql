-- AlterTable
ALTER TABLE "Ferias" ADD COLUMN     "observacao" TEXT,
ADD COLUMN     "vendida" BOOLEAN NOT NULL DEFAULT false;
