"use client"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { isValid, isValid as isValidDate } from "date-fns"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Funcionario } from "@prisma/client"
import { PeriodoAquisitivo } from "@prisma/client"
import InputMask from "react-input-mask"
import { Input } from "./ui/input"
import { Button } from "./ui/button"
import { parse } from "date-fns"
import { Checkbox } from "./ui/checkbox"

const formSchema = z.object({
  funcionarioId: z.string().transform((v) => Number(v)),
  dataInicio: z.string().transform((v) => {
    const parsedDate = parse(v, "dd/MM/yyyy", new Date())
    return isValid(parsedDate) ? parsedDate : null
  }),
  dataFim: z.string().transform((v) => {
    const parsedDate = parse(v, "dd/MM/yyyy", new Date())
    return isValid(parsedDate) ? parsedDate : null
  }),
  periodoAquisitivoId: z.string().transform((v) => Number(v)),
  observacao: z.string().optional(),
  vendida: z.boolean().optional(),
})

interface FeriasFormProps {
  ferias?: {
    id: number
    funcionarioId: number
    dataInicio: Date
    dataFim: Date
    periodoAquisitivoId: number
    observacao: string
    vendida: boolean
  }
}

const FeriasForm: React.FC<FeriasFormProps> = ({ ferias }) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: ferias,
  })
  const [carregados, setCarregados] = useState(false)
  const [funcionarios, setFuncionarios] = useState([])
  const [periodosAquisitivos, setPeriodosAquisitivos] = useState([])

  const fetchFuncionarios = async () => {
    const response = await fetch("api/funcionarios")
    const data = await response.json()
    setFuncionarios(data)
    console.log(data)
  }

  const fetchPeriodosAquisitivos = async (funcionarioId: number) => {
    const response = await fetch(
      `api/aquisitivos?funcionarioId=${funcionarioId}`,
    )
    const data = await response.json()
    setPeriodosAquisitivos(data)
  }

  useEffect(() => {
    const fetchData = async () => {
      if (!carregados) {
        setCarregados(true)
        await fetchFuncionarios()
      }
    }
    fetchData()
  }, [carregados])

  useEffect(() => {
    if (form.watch("funcionarioId")) {
      fetchPeriodosAquisitivos(form.watch("funcionarioId"))
    }
  }, [form.watch("funcionarioId")])

  const onSubmit = async (formFerias: z.infer<typeof formSchema>) => {
    console.log("Estado do formulário antes do envio:", form.getValues())
    console.log("Data Início:", formFerias.dataInicio)
    console.log("Data Fim:", formFerias.dataFim)

    if (!formFerias.dataInicio || !formFerias.dataFim) {
      alert("Datas inválidas!")
      return
    }

    formFerias.funcionarioId = Number(formFerias.funcionarioId)
    console.log(`DEBUG: FORM FERIAS: ${JSON.stringify(formFerias)}`)
    try {
      const response = await fetch("/api/ferias", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formFerias),
      })
      if (response.ok) {
        alert("Férias salvas com sucesso")
      } else {
        alert("Erro ao salvar férias")
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Erro desconhecido"
      console.error(errorMessage)
      alert("Erro ao salvar férias")
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          name="funcionarioId"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Funcionário</FormLabel>
              <FormControl>
                <Select onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um funcionário" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {funcionarios.map((funcionario: Funcionario) => (
                      <SelectItem
                        key={funcionario.id}
                        value={String(funcionario.id)}
                      >
                        {funcionario.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          name="periodoAquisitivoId"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ref. Período Aquisitivo</FormLabel>
              <FormControl>
                <Select onValueChange={field.onChange} defaultValue="-1">
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um funcionário" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {periodosAquisitivos.map(
                      (periodosAquisitivo: PeriodoAquisitivo) => (
                        <SelectItem
                          key={periodosAquisitivo.id}
                          value={periodosAquisitivo.id.toString()}
                        >
                          {`${new Date(periodosAquisitivo.dataInicio).toLocaleDateString()} - ${new Date(periodosAquisitivo.dataFim).toLocaleDateString()}`}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          name="dataInicio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Data de Início</FormLabel>
              <FormControl>
                <InputMask
                  mask="99/99/9999"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                >
                  {(inputProps) => <Input {...inputProps} />}
                </InputMask>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          name="dataFim"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Data de Fim</FormLabel>
              <FormControl>
                <InputMask
                  mask="99/99/9999"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                >
                  {(inputProps) => <Input {...inputProps} />}
                </InputMask>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          name="observacao"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Observação</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          name="vendida"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Período Vendido?</FormLabel>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Salvar</Button>
      </form>
    </Form>
  )
}

export default FeriasForm
