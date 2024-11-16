"use client"
import { useForm } from "react-hook-form"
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

const formSchema = z.object({
  funcionarioId: z.number(),
  dataInicio: z.date(),
  dataFim: z.date(),
  periodoAquisitivoId: z.number(),
})

interface FeriasFormProps {
  ferias?: {
    id: number
    funcionarioId: number
    dataInicio: Date
    dataFim: Date
    periodoAquisitivoId: number
  }
}

const FeriasForm: React.FC<FeriasFormProps> = ({ ferias }) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: ferias,
  })

  return (
    <Form {...form}>
      <form>
        <FormField
          name="funcionarioId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Funcionário</FormLabel>
              <FormControl>
                <Select onValueChange={field.onChange} defaultValue="-1">
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um funcionário" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="1">Funcionário 1</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  )
}

export default FeriasForm
