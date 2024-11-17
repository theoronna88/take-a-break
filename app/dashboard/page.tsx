"use client"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/app/_components/ui/chart"
import React, { useState, useEffect, useMemo } from "react"
import { Label, Pie, PieChart } from "recharts"
import { Card, CardContent } from "../_components/ui/card"
import FeriasVendidasChart from "../_components/charts/FeriasVendidas"
import PeriodosAquisitivosChart from "../_components/charts/PeriodosAquisitivos"

const Dashboard = () => {
  return (
    <div>
      <div>
        <h1>Dashboard</h1>
      </div>
      <div>
        <Card>
          <CardContent>
            <PeriodosAquisitivosChart />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <FeriasVendidasChart />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Dashboard
