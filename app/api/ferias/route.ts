import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { parseISO } from "date-fns"

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  console.log("DEBUG: POST /api/ferias")

  // TODO: Primeiro pegar os dados salvos no banco de dados do periodo aquisitivo,
  // depois verificar se o saldo de férias é suficiente para a quantidade de dias
  // de férias solicitados.

  try {
    const body = await req.json()
    const { funcionarioId, dataInicio, dataFim, periodoAquisitivoId } = body

    if (!funcionarioId || !dataInicio || !dataFim || !periodoAquisitivoId) {
      return NextResponse.json({
        status: 400,
        body: { error: "Campos obrigatórios faltando" },
      })
    }

    const parsedDataInicio = parseISO(dataInicio)
    const parsedDataFim = parseISO(dataFim)

    const periodoAquisitivo = await prisma.periodoAquisitivo.findUnique({
      where: { id: parseInt(periodoAquisitivoId) },
    })
    if (!periodoAquisitivo) {
      return NextResponse.json({
        status: 400,
        body: { error: "Período Aquisitivo não encontrado" },
      })
    }

    const diasUsados =
      Math.floor(
        (parsedDataFim.getTime() - parsedDataInicio.getTime()) /
          (1000 * 60 * 60 * 24),
      ) + 1

    if (diasUsados > periodoAquisitivo.diasDisponiveis) {
      return NextResponse.json({
        status: 400,
        body: { error: "Dias de férias excedem o saldo disponível" },
      })
    }

    const novaFerias = await prisma.ferias.create({
      data: {
        funcionarioId: parseInt(funcionarioId),
        dataInicio: dataInicio,
        dataFim: dataFim,
        periodoAquisitivoId: parseInt(periodoAquisitivoId),
      },
    })

    console.log(dataFim)
    console.log(dataInicio)
    // Converta dataInicio e dataFim para objetos Date

    console.log(diasUsados)

    // TODO: Após a criação de férias é necessário ainda atualizar o periodo aquisitivo
    // para que ele não possa ser utilizado novamente e para que o saldo de férias seja
    // atualizado.
    await prisma.periodoAquisitivo.update({
      where: { id: parseInt(periodoAquisitivoId) },
      data: {
        diasUsados: periodoAquisitivo.diasUsados + diasUsados,
        diasDisponiveis: periodoAquisitivo.diasDisponiveis - diasUsados,
        status:
          periodoAquisitivo.diasUsados + diasUsados === 30
            ? "Fechado"
            : "Pendente",
      },
    })

    return NextResponse.json(novaFerias, { status: 201 })
  } catch (error) {
    console.log(error)
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 },
    )
  }
}
