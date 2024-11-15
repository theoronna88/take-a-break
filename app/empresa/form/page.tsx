"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../_components/ui/form"
import { Input } from "../../_components/ui/input"
import { Button } from "../../_components/ui/button"

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, {
    message: "Nome deve ter no mínimo 3 caracteres",
  }),
  cnpj: z.string().length(14, {
    message: "CNPJ deve ter 14 caracteres, digite apenas números",
  }),
  userId: z.string().optional(),
})

interface EmpresaFormProps {
  empresa?: {
    id: string
    name: string
    cnpj: string
    userId?: string
  }
}

const CadastroEmpresa: React.FC<EmpresaFormProps> = ({ empresa }) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: empresa
      ? {
          ...empresa,
          id: empresa.id ?? "",
          name: empresa.name ?? "",
          cnpj: empresa.cnpj ?? "",
        }
      : { name: "", cnpj: "" },
  })

  const onSubmit = async (formEmpresa: z.infer<typeof formSchema>) => {
    formEmpresa.userId = "cm3hbklrv000076okxq18wcjf"
    console.log(`DEBUG: FORM EMPRESA: ${JSON.stringify(formEmpresa)}`)

    try {
      const response = await fetch("/api/empresas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formEmpresa), // Corrigido para enviar formEmpresa
      })
      if (response.ok) {
        alert("Empresa salva com sucesso")
      } else {
        alert("Erro ao salvar empresa")
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Erro desconhecido"
      console.error(errorMessage)
      alert("Erro ao salvar empresa")
    }
  }

  return (
    <div>
      <h1>Cadastro da Empresa</h1>

      <div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="cnpj"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>CNPJ</FormLabel>
                  <FormControl>
                    <Input placeholder="CNPJ" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit">Salvar</Button>
          </form>
        </Form>
      </div>
    </div>
  )
}

export default CadastroEmpresa
