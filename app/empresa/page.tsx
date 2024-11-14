import { db } from "@/app/_lib/prisma";
import { notFound } from "next/navigation";

interface EmpresaId {
  params: {
    id: string;
  };
}

interface Empresa {
  id: number;
  nome: string;
  cnpj: string;
}

const DetalhesEmpresa = async ({ params }: EmpresaId) => {
  const empresa = await db.empresa.findUnique({
    where: {
      id: Number(params.id),
    },
  });

  if (!empresa) {
    return notFound();
  }

  const e: Empresa = JSON.parse(JSON.stringify(empresa));

  return (
    <div>
      <h1>Dados da Empresa</h1>

      <div>
        <h3>Nome: </h3>
        <h3>{e.nome}</h3>
      </div>
      <div>CNPJ: </div>
      <div>{e.cnpj}</div>
    </div>
  );
};

export default DetalhesEmpresa;
