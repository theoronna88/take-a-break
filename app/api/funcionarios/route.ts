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

    //TODO: Criar um novo período aquisitivo para o funcionário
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

export async function GET() {
  const funcionarios = await prisma.funcionario.findMany();
  return NextResponse.json(funcionarios);
}
