import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "./ui/table";

interface FuncionariosTableProps {
  funcionarios: Funcionario[];
}

interface Funcionario {
  id: number;
  name: string;
  cpf: string;
  dataAdmissao: Date;
}

const FuncionariosTable = ({ funcionarios }: FuncionariosTableProps) => {
  console.log(funcionarios);
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>CPF</TableHead>
          <TableHead>Data Admissão</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {funcionarios.map((funcionario) => (
          <TableRow key={funcionario.id}>
            <TableCell>{funcionario.name}</TableCell>
            <TableCell>{funcionario.cpf}</TableCell>
            <TableCell>
              {new Date(funcionario.dataAdmissao).toLocaleDateString()}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default FuncionariosTable;
