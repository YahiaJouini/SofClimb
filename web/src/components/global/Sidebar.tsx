import { useMemo } from "react"
import { Link, useLocation } from "@tanstack/react-router"
import { useAuthStore } from "@/store/auth"
import { Logo } from "@/components/global/Logo"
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
  const roleLinks = user ? (DASHBOARD_LINKS[user.system_role] ?? []) : []
  const defaultHref = roleLinks[0]?.href ?? "/"

  const sections = useMemo(() => {
    if (!user) return new Map<SidebarSection, SidebarLink[]>()
    const map = new Map<SidebarSection, SidebarLink[]>()
    for (const item of roleLinks) {
      if (!map.has(item.section)) map.set(item.section, [])
      map.get(item.section)!.push(item)
    }
    return map
  }, [roleLinks, user])

  if (!user) return null

  // Find the single best (longest) matching href so only one link is active
  const bestMatchHref = roleLinks.reduce<string | null>((best, item) => {
    if (typeof item.href !== "string") return best
    const href = item.href
    const matches =
      location.pathname === href ||
      location.pathname.startsWith(href + "/")
    if (!matches) return best
    if (best === null || href.length > best.length) return href
    return best
  }, null)

  return (
    <ShadcnSidebar className="bg-sidebar" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              className="hover:bg-transparent active:bg-transparent"
            >
              <Link to={defaultHref} className="flex items-center">
                <Logo />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {sections.size === 0 ? (
          <div className="text-muted-foreground px-4 py-6 text-sm">
            No modules are assigned to this role yet.
          </div>
        ) : (
          Array.from(sections.entries()).map(([section, links]) => (
            <SidebarGroup key={section}>
              <SidebarGroupLabel className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                {section}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="gap-2">
                  {links.map((item) => {
                    const isActive =
                      typeof item.href === "string" &&
                      item.href === bestMatchHref

                    if (item.disabled) {
                      return (
                        <SidebarMenuItem key={item.href + item.label}>
                          <SidebarMenuButton
                            tooltip={`${item.label} — Coming Soon`}
                            className="pointer-events-none py-2 font-medium opacity-40"
                          >
                            <item.icon
                              className="h-5 w-5 shrink-0"
                              color="currentColor"
                            />
                            <span className="text-sm">{item.label}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    }

                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          tooltip={item.label}
                          className="hover:bg-primary/10 hover:text-primary data-[active=true]:bg-primary/10 data-[active=true]:text-primary py-2 font-medium transition-colors"
                        >
                          <Link to={item.href}>
                            <item.icon
                              className="h-5 w-5 shrink-0"
                              color="currentColor"
                            />
                            <span className="text-sm">{item.label}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))
        )}
      </SidebarContent>
    </ShadcnSidebar>
  )
}