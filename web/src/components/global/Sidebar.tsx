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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ChevronRight } from "lucide-react"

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
                    const children = item.children ?? []
                    const isChildActive = children.some((c) => {
                      if (c.href === location.pathname) return true
                      if (typeof c.href === "string" && location.pathname.startsWith(c.href + "/")) return true
                      return false
                    })

                    const isActive =
                      isChildActive ||
                      item.href === location.pathname ||
                      (item.href !== defaultHref &&
                        typeof item.href === "string" &&
                        location.pathname.startsWith(item.href + "/"))

                    if (children.length === 0) {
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
                    }

                    return (
                      <Collapsible
                        key={item.href}
                        defaultOpen={isActive}
                        asChild
                        className="group/collapsible"
                      >
                        <SidebarMenuItem>
                          <CollapsibleTrigger asChild>
                            <SidebarMenuButton
                              isActive={isActive}
                              tooltip={item.label}
                              className="hover:bg-primary/10 hover:text-primary data-[active=true]:bg-primary/10 data-[active=true]:text-primary py-2 font-medium transition-colors"
                            >
                              <item.icon
                                className="h-5 w-5 shrink-0"
                                color="currentColor"
                              />
                              <span className="text-sm">{item.label}</span>
                              <ChevronRight className="ml-auto size-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
                            </SidebarMenuButton>
                          </CollapsibleTrigger>

                          <CollapsibleContent>
                            <SidebarMenuSub>
                              {children.map((child) => {
                                const childActive =
                                  child.href === location.pathname ||
                                  (typeof child.href === "string" &&
                                    location.pathname.startsWith(child.href + "/"))
                                return (
                                  <SidebarMenuSubItem key={child.href}>
                                    <SidebarMenuSubButton
                                      asChild
                                      isActive={childActive}
                                    >
                                      <Link to={child.href}>
                                        <span>{child.label}</span>
                                      </Link>
                                    </SidebarMenuSubButton>
                                  </SidebarMenuSubItem>
                                )
                              })}
                            </SidebarMenuSub>
                          </CollapsibleContent>
                        </SidebarMenuItem>
                      </Collapsible>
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
