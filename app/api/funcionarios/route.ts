import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { parse } from "date-fns";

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

    const parsedDate = parse(dataAdmissao, "dd/MM/yyyy", new Date());

    const novoFuncionario = await prisma.funcionario.create({
      data: {
        name,
        cpf,
        dataAdmissao: parsedDate,
        empresa: {
          connect: { id: parseInt(empresaId) },
        },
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
