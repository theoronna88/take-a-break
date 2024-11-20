"use client"

import FeriasVendidasChart from "../_components/charts/FeriasVendidas"
import PeriodosAquisitivosChart from "../_components/charts/PeriodosAquisitivos"
import SidebarLeft from "../_components/layout/Sidebar-left"
import SidebarRight from "../_components/layout/Sidebar-right"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "../_components/ui/breadcrumb"
import { Card, CardContent, CardHeader } from "../_components/ui/card"
import { Separator } from "../_components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "../_components/ui/sidebar"

const Dash = ({ children }: Readonly<{ children: React.ReactNode }>) => {
  return (
    <>
      <Card className="h-auto w-full max-w-5xl">
        <CardHeader>Gráfico 1</CardHeader>
        <CardContent>
          <PeriodosAquisitivosChart />
        </CardContent>
      </Card>
      <Card className="h-auto w-full max-w-5xl">
        <CardHeader>Gráfico 2</CardHeader>
        <CardContent>
          <FeriasVendidasChart />
        </CardContent>
      </Card>
    </>
  )
}

export default Dash
