import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { parse, addDays, addMonths, add } from "date-fns"

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, cpf, dataAdmissao, empresaId } = body

    if (!name || !cpf || !dataAdmissao || !empresaId) {
      return NextResponse.json(
        { error: "Campos obrigatórios faltando" },
        { status: 400 },
      )
    }

    const parsedDataAdmissao = parse(dataAdmissao, "dd/MM/yyyy", new Date())

    const novoFuncionario = await prisma.funcionario.create({
      data: {
        name,
        cpf,
        dataAdmissao: parsedDataAdmissao,
        empresa: {
          connect: { id: parseInt(empresaId) },
        },
      },
    })

    const totalAnosTrabalhados =
      new Date().getFullYear() - parsedDataAdmissao.getFullYear()
    for (let i = 0; i <= totalAnosTrabalhados; i++) {
      const dataInicio = addDays(addMonths(parsedDataAdmissao, i * 12), -1)
      const dataFim = addDays(addMonths(parsedDataAdmissao, (i + 1) * 12), -2)

      let status = "Aberto"
      if (
        Math.abs(
          Math.floor(
            (dataFim.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
          ) / 364,
        ) > 1
      ) {
        status = "Vencido"
      } else {
        status = "Aberto"
      }

      await prisma.periodoAquisitivo.create({
        data: {
          funcionarioId: novoFuncionario.id,
          dataInicio,
          dataFim,
          diasTotais: 30,
          diasUsados: 0,
          diasDisponiveis: 30,
          status,
        },
      })
    }

    return NextResponse.json(novoFuncionario, { status: 201 })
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
  const filtroPeriodosAquisitivos = searchParams.get("funcAquisitivos")

  if (filtroPeriodosAquisitivos) {
    const funcionariosParaAtualizar = await prisma.funcionario.findMany({
      include: {
        periodosAquisitivos: {
          orderBy: {
            dataFim: "desc", // Ordena os períodos aquisitivos do mais recente para o mais antigo
          },
        },
      },
    })

    interface Funcionario {
      id: number
      name: string
      cpf: string
      dataAdmissao: Date
      empresaId: number
      periodosAquisitivos: PeriodoAquisitivo[]
    }

    interface PeriodoAquisitivo {
      id: number
      funcionarioId: number
      dataInicio: Date
      dataFim: Date
      diasTotais: number
      diasUsados: number
      diasDisponiveis: number
      status: string
    }

    let totalFuncionariosAtualizados = 0
    const funcionariosComPeriodosDesatualizados = Promise.all(
      funcionariosParaAtualizar.filter(async (funcionario: Funcionario) => {
        const { dataAdmissao, periodosAquisitivos } = funcionario

        const anosTrabalhados = Math.floor(
          (Number(new Date()) - Number(new Date(dataAdmissao))) /
            (1000 * 60 * 60 * 24 * 365),
        )
        const dataInicioEsperada = addDays(
          addMonths(new Date(dataAdmissao), 12 * anosTrabalhados),
          -1,
        )
        const dataFimEsperada = addDays(
          addMonths(new Date(dataAdmissao), 12 * (anosTrabalhados + 1)),
          -2,
        )
        const ultimoPeriodo = periodosAquisitivos[0]

        if (!ultimoPeriodo) {
          totalFuncionariosAtualizados++
          await addPeriodoAquisitivo(
            funcionario.id,
            dataInicioEsperada,
            dataFimEsperada,
          )
          return true
        }

        const periodoDesatualizado =
          new Date(ultimoPeriodo.dataInicio).getTime() !==
            dataInicioEsperada.getTime() ||
          new Date(ultimoPeriodo.dataFim).getTime() !==
            dataFimEsperada.getTime()

        if (periodoDesatualizado) {
          totalFuncionariosAtualizados++
          await addPeriodoAquisitivo(
            funcionario.id,
            dataInicioEsperada,
            dataFimEsperada,
          )
        }

        return periodoDesatualizado
      }),
    )

    return NextResponse.json(
      "Total de funcionarios atualizados: " + totalFuncionariosAtualizados,
    )
  }

  const funcionarios = await prisma.funcionario.findMany()
  return NextResponse.json(funcionarios)
}

function addPeriodoAquisitivo(
  funcionarioId: number,
  dataInicio: Date,
  dataFim: Date,
) {
  return prisma.periodoAquisitivo.create({
    data: {
      funcionarioId,
      dataInicio,
      dataFim,
      diasTotais: 30,
      diasUsados: 0,
      diasDisponiveis: 30,
      status: "Aberto",
    },
  })
}
