import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, cnpj, userId } = body;

    if (!name || !cnpj || !userId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const novaEmpresa = await prisma.empresa.create({
      data: {
        name,
        cnpj,
        user: {
          connect: { id: userId },
        },
      },
    });
    return NextResponse.json(novaEmpresa, { status: 201 });
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function GET() {
  const empresas = await prisma.empresa.findMany();
  return NextResponse.json(empresas);
}
