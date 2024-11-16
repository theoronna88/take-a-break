import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { parse, addDays, addMonths, add } from "date-fns"

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  console.log("DEBUG: req", req)
  try {
    const body = await req.json()
    const { name, cpf, dataAdmissao, empresaId } = body
    console.log("DATA: ", dataAdmissao)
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

    //Cria os periodos aquisitivos necessários para o funcionario
    // Total de anos de trabalho
    const totalAnosTrabalhados =
      new Date().getFullYear() - parsedDataAdmissao.getFullYear()
    console.log("Total de anos trabalhados: ", totalAnosTrabalhados)
    for (let i = 0; i <= totalAnosTrabalhados; i++) {
      console.log("Ano: ", i)
      console.log(
        "Data Inicio: ",
        addDays(addMonths(parsedDataAdmissao, i * 12), -1),
      )
      console.log(
        "Data Fim: ",
        addDays(addMonths(parsedDataAdmissao, (i + 1) * 12), -2),
      )

      const dataInicio = addDays(addMonths(parsedDataAdmissao, i * 12), -1)
      const dataFim = addDays(addMonths(parsedDataAdmissao, (i + 1) * 12), -2)

      let status = "Aberto"
      console.log("Diferença de dias: ")
      console.log(
        Math.floor(
          (dataFim.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
        ),
      )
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

      //Arrumar Status do periodo aquisitivo para comparar com a data atual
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

        // 1. Calcula o número de anos trabalhados
        const anosTrabalhados = Math.floor(
          (Number(new Date()) - Number(new Date(dataAdmissao))) /
            (1000 * 60 * 60 * 24 * 365), // Diferença em anos
        )
        console.log("Anos trabalhados: ", anosTrabalhados)

        // 2. Calcula o período aquisitivo esperado com base nos anos trabalhados
        const dataInicioEsperada = addDays(
          addMonths(new Date(dataAdmissao), 12 * anosTrabalhados),
          -1,
        )
        console.log("Data Inicio Esperada: ", dataInicioEsperada)

        const dataFimEsperada = addDays(
          addMonths(new Date(dataAdmissao), 12 * (anosTrabalhados + 1)),
          -2,
        )
        console.log("Data Fim Esperada: ", dataFimEsperada)

        // 3. Verifica se existe algum período correspondente
        const ultimoPeriodo = periodosAquisitivos[0] // O mais recente (ordenado pelo `orderBy` acima)

        if (!ultimoPeriodo) {
          // Caso não existam períodos, precisa criar
          totalFuncionariosAtualizados++
          await addPeriodoAquisitivo(
            funcionario.id,
            dataInicioEsperada,
            dataFimEsperada,
          )
          return true
        }

        // 4. Verifica se o último período está desatualizado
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

    // return NextResponse.json(funcionariosParaAtualizar)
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
