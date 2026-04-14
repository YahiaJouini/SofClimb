import { useMemo } from "react"
import { Link, useLocation } from "@tanstack/react-router"
import { Mountain } from "lucide-react"
import { useAuthStore } from "@/store/auth"
import {
  DASHBOARD_LINKS,
  type SidebarSection,
  type SidebarLink,
} from "@/lib/navigation"
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function Sidebar() {
  const { user } = useAuthStore()
  const location = useLocation()

  const sections = useMemo(() => {
    if (!user) return new Map<SidebarSection, SidebarLink[]>()
    const map = new Map<SidebarSection, SidebarLink[]>()
    for (const item of DASHBOARD_LINKS[user.system_role] || []) {
      if (!map.has(item.section)) map.set(item.section, [])
      map.get(item.section)!.push(item)
    }
    return map
  }, [user])

  if (!user) return null

  return (
    <ShadcnSidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              className="hover:bg-transparent active:bg-transparent"
            >
              <Link
                to={DASHBOARD_LINKS[user.system_role][0].href}
                className="flex items-center gap-2"
              >
                <div className="bg-primary text-primary-foreground flex aspect-square size-8 shrink-0 items-center justify-center rounded-md shadow-sm">
                  <Mountain className="h-5 w-5" strokeWidth={2.5} />
                </div>
                <div className="grid flex-1 text-left text-lg leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="text-foreground truncate font-bold tracking-tight">
                    Sof<span className="text-primary">climb</span>
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {Array.from(sections.entries()).map(([section, links]) => (
          <SidebarGroup key={section}>
            <SidebarGroupLabel className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
              {section}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-2">
                {links.map((item) => {
                  const isActive = location.pathname === item.href
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.label}
                        className="hover:bg-primary/10 hover:text-primary data-[active=true]:bg-primary/10 data-[active=true]:text-primary py-2 font-medium transition-colors"
                      >
                        <Link to={item.href}>
                          <item.icon className="h-5 w-5 shrink-0" />
                          <span className="text-sm">{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </ShadcnSidebar>
  )
}
