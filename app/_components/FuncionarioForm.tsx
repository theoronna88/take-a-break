"use client";
import * as React from "react";
import { useEffect, useState } from "react";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import InputMask from "react-input-mask";

const formSchema = z.object({
  name: z.string().nonempty(),
  cpf: z.string().nonempty(),
  dataAdmissao: z.string(),
  empresaId: z.string().nonempty(),
});

const FuncionarioForm = () => {
  const [empresas, setEmpresas] = useState([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      empresaId: "1",
    },
  });

  useEffect(() => {
    const fetchEmpresas = async () => {
      const response = await fetch("api/empresas", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (empresas) {
        const empresas = await response.json();
        setEmpresas(empresas);
      } else {
        console.log(response);
        alert("Erro ao buscar empresas");
      }

      setEmpresas(empresas);
    };
    fetchEmpresas();
  }, []);

  const handleSubmit = async (formFuncionario: z.infer<typeof formSchema>) => {
    console.log(formFuncionario);

    try {
      const response = await fetch("/api/funcionarios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formFuncionario),
      });
      if (response.ok) {
        alert("Funcionário salvo com sucesso");
      } else {
        alert("Erro ao salvar funcionário");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Erro desconhecido";
      console.error(errorMessage);
      alert("Erro ao salvar funcionário");
    }
  };

  return (
    <div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <FormField
            control={form.control}
            name="empresaId"
            render={({ field }) => (
              <FormItem className="w-11/12">
                <FormControl>
                  <Input {...field} value="1" readOnly type="hidden" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="w-11/12">
                <FormLabel>Nome</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="cpf"
            render={({ field }) => (
              <FormItem className="w-11/12">
                <FormLabel>CPF</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="dataAdmissao"
            render={({ field }) => (
              <FormItem className="w-11/12">
                <FormLabel>Data de Admissão</FormLabel>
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
          <Button type="submit">Salvar</Button>
        </form>
      </Form>
    </div>
  );
};

export default FuncionarioForm;
