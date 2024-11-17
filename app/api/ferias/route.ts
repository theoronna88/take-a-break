import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { parseISO } from "date-fns"

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      funcionarioId,
      dataInicio,
      dataFim,
      periodoAquisitivoId,
      observacao,
      vendida,
    } = body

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
        observacao,
        vendida,
      },
    })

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

export async function GET(req: NextRequest) {
  try {
    const ferias = await prisma.ferias.findMany({
      where: {
        AND: [
          {
            dataInicio: { gte: new Date(new Date().getFullYear() + "-01-01") },
            dataFim: { lte: new Date(new Date().getFullYear() + "-12-31") },
          },
        ],
      },
      orderBy: { dataInicio: "asc" },
    })
    return NextResponse.json(ferias)
  } catch (error) {
    console.log(error)
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 },
    )
  }
}
