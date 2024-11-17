import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { parse } from "date-fns"

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  console.log("DEBUG: POST /api/ferias")
  console.log(req.body)
  try {
    const body = await req.json()
    const { funcionarioId, dataInicio, dataFim, periodoAquisitivoId } = body

    if (!funcionarioId || !dataInicio || !dataFim || !periodoAquisitivoId) {
      return {
        status: 400,
        body: { error: "Campos obrigatórios faltando" },
      }
    }

    const novaFerias = await prisma.ferias.create({
      data: {
        funcionarioId: parseInt(funcionarioId),
        dataInicio: dataInicio,
        dataFim: dataFim,
        periodoAquisitivoId: parseInt(periodoAquisitivoId),
      },
    })

    // TODO: Após a criação de férias é necessário ainda atualizar o periodo aquisitivo
    // para que ele não possa ser utilizado novamente e para que o saldo de férias seja
    // atualizado.

    return NextResponse.json(novaFerias, { status: 201 })
  } catch (error) {
    console.log(error)
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 },
    )
  }
}
