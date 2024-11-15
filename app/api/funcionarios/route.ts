import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { parse, addDays, addMonths } from "date-fns";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  console.log("DEBUG: req", req);
  try {
    const body = await req.json();
    const { name, cpf, dataAdmissao, empresaId } = body;
    console.log("DATA: ", dataAdmissao);
    if (!name || !cpf || !dataAdmissao || !empresaId) {
      return NextResponse.json(
        { error: "Campos obrigatórios faltando" },
        { status: 400 }
      );
    }

    const parsedDataAdmissao = parse(dataAdmissao, "dd/MM/yyyy", new Date());

    const novoFuncionario = await prisma.funcionario.create({
      data: {
        name,
        cpf,
        dataAdmissao: parsedDataAdmissao,
        empresa: {
          connect: { id: parseInt(empresaId) },
        },
      },
    });

    //Cria os periodos aquisitivos necessários para o funcionario
    // Total de anos de trabalho
    const totalAnosTrabalhados =
      new Date().getFullYear() - parsedDataAdmissao.getFullYear();
    console.log("Total de anos trabalhados: ", totalAnosTrabalhados);
    for (let i = 0; i < totalAnosTrabalhados; i++) {
      console.log("Ano: ", i);
      console.log(
        "Data Inicio: ",
        addDays(addMonths(parsedDataAdmissao, i * 12), -1)
      );
      console.log(
        "Data Fim: ",
        addDays(addMonths(parsedDataAdmissao, (i + 1) * 12), -2)
      );
      const novoAquisitivo = await prisma.periodoAquisitivo.create({
        data: {
          funcionarioId: novoFuncionario.id,
          dataInicio: addDays(addMonths(parsedDataAdmissao, i * 12), -1),
          dataFim: addDays(addMonths(parsedDataAdmissao, (i + 1) * 12), -2),
          diasTotais: 30,
          diasUsados: 0,
          diasDisponiveis: 30,
          status: "aberto",
        },
      });
    }

    // Cria um novo período aquisitivo para o funcionário
    const novoAquisitivo = await prisma.periodoAquisitivo.create({
      data: {
        funcionarioId: novoFuncionario.id,
        dataInicio: addDays(addMonths(parsedDataAdmissao, 12), -1),
        dataFim: addDays(addMonths(parsedDataAdmissao, 24), -2),
        diasTotais: 30,
        diasUsados: 0,
        diasDisponiveis: 30,
        status: "ativo",
      },
    });

    return NextResponse.json(novoFuncionario, { status: 201 });
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const filtroPeriodosAquisitivos = searchParams.get("funcAquisitivos");

  if (filtroPeriodosAquisitivos) {
    const funcionariosParaAtualizar = await prisma.funcionario.findMany({
      where: {
        OR: [
          // Funcionários sem períodos aquisitivos (nunca tiveram um período)
          { periodosAquisitivos: { none: {} } },

          // Funcionários com pelo menos um período fechado há mais de um ano
          {
            periodosAquisitivos: {
              some: {
                status: "Fechado",
                dataFim: {
                  lte: new Date(
                    new Date().setFullYear(new Date().getFullYear() - 1)
                  ), // Data de fechamento há mais de um ano
                },
              },
            },
          },

          // Funcionários com somente períodos abertos mas admissão há mais de um ano
          {
            periodosAquisitivos: {
              every: {
                status: "Aberto",
              },
            },
            dataAdmissao: {
              lte: new Date(
                new Date().setFullYear(new Date().getFullYear() - 1)
              ), // Admissão há mais de um ano
            },
          },
        ],
      },
    });
    if (funcionariosParaAtualizar.length > 0) {
      // TODO: Adicionar Periodo Aquisitivo para os funcionários que precisam

      return NextResponse.json(
        "Total de funcionários para atualizar: " +
          funcionariosParaAtualizar.length
      );
    }
    return NextResponse.json(funcionariosParaAtualizar);
  }

  const funcionarios = await prisma.funcionario.findMany();
  return NextResponse.json(funcionarios);
}
