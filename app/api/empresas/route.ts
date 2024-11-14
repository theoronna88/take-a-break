import { NextRequest, NextResponse } from "next/server";
import { Prisma, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const { nome, cnpj } = await req.json();
    const novaEmpresa = await prisma.empresa.create({
      data: {
        nome,
        cnpj,
      },
    });
    return NextResponse.json(novaEmpresa, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { erro: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const empresas = await prisma.empresa.findMany();
    return NextResponse.json(empresas);
  } catch (error) {
    return NextResponse.json(
      { erro: (error as Error).message },
      { status: 500 }
    );
  }
}
