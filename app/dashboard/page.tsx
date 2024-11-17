"use client"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/app/_components/ui/chart"
import React, { useState, useEffect, useMemo } from "react"
import { Label, Pie, PieChart } from "recharts"

const chartConfig = {
  visitors: {
    label: "Visitors1",
  },
  chrome: {
    label: "Chrome",
    color: "hsl(var(--char-1))",
  },
  safari: {
    label: "Safari",
    color: "hsl(var(--chart-2))",
  },
  firefox: {
    label: "Firefox",
    color: "hsl(var(--chart-3))",
  },
  edge: {
    label: "Edge",
    color: "hsl(var(--chart-4))",
  },
  other: {
    label: "Other",
    color: "hsl(var(--chart-5))",
  },
  open: {
    label: "Aberto",
    color: "hsl(var(--open))",
  },
  closed: {
    label: "Fechado",
    color: "hsl(var(--closed))",
  },
  pending: {
    label: "Pendente",
    color: "hsl(var(--pending))",
  },
  expired: {
    label: "Vencido",
    color: "hsl(var(--expired))",
  },
} satisfies ChartConfig

const statusData: Record<
  "Aberto" | "Fechado" | "Pendente" | "Vencido",
  { fill: string }
> = {
  Aberto: { fill: "var(--color-open)" },
  Fechado: { fill: "var(--color-closed)" },
  Pendente: { fill: "var(--color-pending)" },
  Vencido: { fill: "var(--color-expired)" },
}

interface PeriodoAquisitivo {
  id: number
  funcionarioId: number
  dataInicio: string
  dataFim: string
  status: string
}

const Dashboard = () => {
  const [periodosAquisitivos, setPeriodosAquisitivos] = useState<
    PeriodoAquisitivo[]
  >([])
  const [carregados, setCarregados] = useState(false)
  const totalAquisitivos = useMemo(() => {
    return periodosAquisitivos.reduce((acc, curr) => acc + 1, 0)
  }, [periodosAquisitivos])
  const statusCounts = useMemo(() => {
    const counts = periodosAquisitivos.reduce(
      (acc, curr) => {
        acc[curr.status] = (acc[curr.status] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )
    return Object.keys(counts).map((status) => ({
      status,
      count: counts[status],
      fill: statusData[status as keyof typeof statusData].fill,
    }))
  }, [periodosAquisitivos])

  const fetchPeriodosAquisitivos = async () => {
    const response = await fetch(`api/aquisitivos`)
    const data = await response.json()
    setPeriodosAquisitivos(data)
    console.log(data)
  }

  useEffect(() => {
    const fetchData = async () => {
      if (!carregados) {
        setCarregados(true)
        await fetchPeriodosAquisitivos()
      }
    }
    fetchData()
  }, [carregados])

  useEffect(() => {
    console.log(statusCounts)
  }, [periodosAquisitivos])

  return (
    <div>
      <div>
        <h1>Dashboard</h1>
      </div>
      <div>
        <ChartContainer config={chartConfig}>
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={statusCounts}
              dataKey={"count"}
              nameKey={"status"}
              innerRadius={100}
              strokeWidth={5}
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-3xl font-bold"
                        >
                          {totalAquisitivos.toLocaleString()}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-muted-foreground"
                        >
                          Períodos Aquisitivos
                        </tspan>
                      </text>
                    )
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </div>
    </div>
  )
}

export default Dashboard
