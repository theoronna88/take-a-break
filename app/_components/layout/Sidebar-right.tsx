import { Sidebar, SidebarContent } from "../ui/sidebar"

const SidebarRight = () => {
  return (
    <Sidebar
      collapsible="none"
      className="sticky top-0 hidden h-svh border-l lg:flex"
    >
      <SidebarContent>
        <div className="adds">Future Ads</div>
      </SidebarContent>
    </Sidebar>
  )
}

export default SidebarRight
