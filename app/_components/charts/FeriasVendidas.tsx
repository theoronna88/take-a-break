"use client"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/app/_components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/app/_components/ui/chart"
import { useEffect, useState } from "react"
import { Ferias } from "@prisma/client"
import { parseISO } from "date-fns"

const chartConfig = {
  paga: {
    label: "Paga",
    color: "hsl(var(--chart-1))",
  },
  gozada: {
    label: "Gozada",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

const FeriasVendidasChart = () => {
  const [carregados, setCarregados] = useState(false)
  const [ferias, setFerias] = useState<Ferias[]>([])
  const [feriasData, setFeriasData] = useState<
    { month: string; vendida: number; gozada: number }[]
  >([])
  const l: { [key: string]: { vendida: number; gozada: number } } = {}

  const fetchFerias = async () => {
    const response = await fetch("/api/ferias")
    const data = await response.json()

    console.log(data)
    console.log(
      new Intl.DateTimeFormat("pt-BT", { month: "long" }).format(
        parseISO(data[0].dataInicio),
      ),
    )

    data.forEach((ferias: Ferias) => {
      const month = new Intl.DateTimeFormat("pt-BT", { month: "long" }).format(
        parseISO(ferias.dataInicio.toString()),
      )

      if (ferias.vendida) {
        if (!l[month]) {
          l[month] = { vendida: 0, gozada: 0 }
        }
        l[month].vendida += 1
      } else {
        if (!l[month]) {
          l[month] = { vendida: 0, gozada: 0 }
        }
        l[month].gozada += 1
      }
    })

    const formattedData = Object.entries(l).map(([month, values]) => ({
      month,
      ...values,
    }))

    setFeriasData(formattedData)
    setFerias(data)
  }

  useEffect(() => {
    const fetchData = async () => {
      if (!carregados) {
        await fetchFerias()
        setCarregados(true)
      }
    }
    fetchData()
  }, [ferias])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Férias Pagas / Gozadas no Ano Atual</CardTitle>
        <CardDescription></CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <BarChart accessibilityLayer data={feriasData}>
            <CartesianGrid vertical={true} />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dashed" />}
            />
            <Bar dataKey="vendida" fill="var(--color-paga)" radius={4} />
            <Bar dataKey="gozada" fill="var(--color-gozada)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none"></div>
        <div className="text-muted-foreground leading-none"></div>
      </CardFooter>
    </Card>
  )
}

export default FeriasVendidasChart
