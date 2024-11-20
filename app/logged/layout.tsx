import { ReactNode } from "react"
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

const LoggedLayout = ({ children }: Readonly<{ children: ReactNode }>) => {
  return (
    <div>
      <SidebarProvider>
        <SidebarLeft />
        <SidebarInset>
          <header className="sticky top-0 flex h-14 shrink-0 items-center gap-2 bg-background">
            <div className="flex flex-1 items-center gap-2 px-3">
              <SidebarTrigger />
              <Separator orientation="vertical" className="mr-2 h-[100vh]" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbPage className="line-clamp-1"></BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4">
            <div className="mx-auto h-auto w-full max-w-5xl gap-3 rounded-xl bg-slate-500">
              <div className="mx-auto flex h-full w-full flex-col items-center gap-4 p-2">
                {children}
              </div>
            </div>
          </div>
        </SidebarInset>
        <SidebarRight />
      </SidebarProvider>
    </div>
  )
}

export default LoggedLayout
