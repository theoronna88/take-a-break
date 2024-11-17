import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { parse } from "date-fns"

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      funcionarioId,
      dataInicio,
      dataFim,
      diasTotais,
      diasUsados,
      diasDisponiveis,
      status,
    } = body

    if (
      !funcionarioId ||
      !dataInicio ||
      !dataFim ||
      !diasTotais ||
      !diasUsados ||
      !diasDisponiveis ||
      !status
    ) {
      return NextResponse.json(
        { error: "Campos obrigatórios faltando" },
        { status: 400 },
      )
    }

    const parsedDataInicio = parse(dataInicio, "dd/MM/yyyy", new Date())
    const parsedDataFim = parse(dataInicio, "dd/MM/yyyy", new Date())

    const novoAquisitivo = await prisma.periodoAquisitivo.create({
      data: {
        funcionarioId: parseInt(funcionarioId),
        dataInicio: parsedDataInicio,
        dataFim: parsedDataFim,
        diasTotais,
        diasUsados,
        diasDisponiveis,
        status,
      },
    })
    return NextResponse.json(novoAquisitivo, { status: 201 })
  } catch (error) {
    console.log(error)
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 },
    )
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const funcionarioId = searchParams.get("funcionarioId")

  if (!funcionarioId) {
    const periodoAquisitivos = await prisma.periodoAquisitivo.findMany({
      where: {
        OR: [
          { status: "Aberto" },
          { status: "Vencido" },
          { status: "Pendente" },
        ],
        dataFim: { lte: new Date(new Date().getFullYear() + "-12-31") },
      },
      orderBy: { dataFim: "asc" },
    })
    return NextResponse.json(periodoAquisitivos)
  }

  const periodoAquisitivos = await prisma.periodoAquisitivo.findMany({
    where: {
      funcionarioId: parseInt(funcionarioId),
      OR: [{ status: "Aberto" }, { status: "Vencido" }, { status: "Pendente" }],
      dataFim: { lt: new Date() },
    },
    orderBy: { dataFim: "asc" },
  })

  return NextResponse.json(periodoAquisitivos)
}
