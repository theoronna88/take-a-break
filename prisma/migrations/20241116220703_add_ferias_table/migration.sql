-- CreateTable
CREATE TABLE "Ferias" (
    "id" SERIAL NOT NULL,
    "funcionarioId" INTEGER NOT NULL,
    "dataInicio" TIMESTAMP(3) NOT NULL,
    "dataFim" TIMESTAMP(3) NOT NULL,
    "periodoAquisitivoId" INTEGER NOT NULL,

    CONSTRAINT "Ferias_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Ferias" ADD CONSTRAINT "Ferias_funcionarioId_fkey" FOREIGN KEY ("funcionarioId") REFERENCES "Funcionario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ferias" ADD CONSTRAINT "Ferias_periodoAquisitivoId_fkey" FOREIGN KEY ("periodoAquisitivoId") REFERENCES "PeriodoAquisitivo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
