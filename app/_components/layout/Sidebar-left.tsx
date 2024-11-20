"use client"

import { Home, Users } from "lucide-react"
import { Sidebar, SidebarContent, SidebarHeader } from "../ui/sidebar"
import NavMain from "./NavMain"

const data = {
  navMain: [
    {
      title: "Home",
      url: "/logged",
      icon: Home,
    },
    {
      title: "Funcionários",
      url: "/logged/funcionario",
      icon: Users,
    },
    {
      title: "Férias",
      url: "/logged/ferias",
      icon: Users,
    },
  ],
}

const SidebarLeft = ({ ...props }: React.ComponentProps<typeof Sidebar>) => {
  return (
    <Sidebar className="border-r-0" {...props}>
      <SidebarHeader>Take-A-Break</SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
    </Sidebar>
  )
}

export default SidebarLeft
