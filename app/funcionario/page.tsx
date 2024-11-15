"use client";
import { Suspense, useEffect, useState } from "react";
import FuncionarioForm from "../_components/FuncionarioForm";
import { Button } from "../_components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger,
} from "../_components/ui/dialog";
import FuncionariosTable from "../_components/FuncionarioTable";

interface Funcionario {
  id: number;
  name: string;
  cpf: string;
  dataAdmissao: Date;
}
const FuncionarioPage = () => {
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [carregados, setCarregados] = useState(false);

  const fetchFuncionarios = async () => {
    const response = await fetch("api/funcionarios");
    const data = await response.json();
    setFuncionarios(data);
  };

  useEffect(() => {
    if (!carregados) {
      setCarregados(true);
      fetchFuncionarios();
    }
    console.log(funcionarios);
  }, [funcionarios]);

  return (
    <div>
      <h3>Funcionários</h3>
      <div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>Novo</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>Novo Funcionário</DialogHeader>
            <FuncionarioForm />
          </DialogContent>
        </Dialog>
      </div>
      <div>Div para busca de funcionarios</div>
      <div>
        <Suspense fallback={<div>Carregando...</div>}>
          <FuncionariosTable funcionarios={funcionarios} />
        </Suspense>
      </div>
    </div>
  );
};

const FuncionariosPageWrapper = () => (
  <Suspense fallback={<div>Carregando...</div>}>
    <FuncionarioPage />
  </Suspense>
);

export default FuncionariosPageWrapper;
