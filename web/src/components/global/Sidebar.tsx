import { cn } from "@/lib/utils"
import { Link } from "@tanstack/react-router"
import { LogOut, PanelLeftClose, PanelLeftOpen, Mountain } from "lucide-react"
import { useMemo, useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { DASHBOARD_LINKS, type SidebarLink, type SidebarSection } from "@/lib/navigation"
import { useAuthStore } from "@/store/auth"
import type { User } from "@/types/user"

function BrandLogo() {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <div className="relative shrink-0 flex h-8 w-8 items-center justify-center rounded-xl bg-primary shadow-sm">
        <Mountain className="h-4 w-4 text-primary-foreground" strokeWidth={2.5} />
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-background ring-2 ring-primary" />
      </div>
      <span className="text-foreground text-lg font-bold tracking-tight">
        Sof<span className="text-primary">climb</span>
      </span>
    </div>
  )
}

// ─── Section label ────────────────────────────────────────────────────────────
function SectionLabel({ label, collapsed }: { label: string; collapsed: boolean }) {
  if (collapsed) {
    return <div className="mx-3 mt-5 mb-2 h-px bg-border" />
  }
  return (
    <div className="mt-5 mb-2 mx-3">
      <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase select-none">
        {label}
      </span>
    </div>
  )
}

// ─── Nav item ─────────────────────────────────────────────────────────────────
function NavItem({ item, collapsed }: { item: SidebarLink; collapsed: boolean }) {
  const Icon = item.icon
  const inner = (
    <Link
      to={item.href}
      className={cn(
        "group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-all",
        "hover:bg-primary/10 hover:text-primary",
        collapsed && "justify-center px-0 py-2.5"
      )}
      activeProps={{
        className: cn(
          "bg-primary/10 text-primary pointer-events-none font-semibold",
          !collapsed && "before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:h-5 before:w-1 before:rounded-r-full before:bg-primary"
        ),
      }}
      activeOptions={{ exact: true }}
    >
      <Icon className="h-5 w-5 shrink-0 transition-colors group-hover:text-primary" />
      {!collapsed && (
        <span className="truncate">{item.label}</span>
      )}
    </Link>
  )

  if (!collapsed) return inner

  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>{inner}</TooltipTrigger>
      <TooltipContent side="right" className="text-xs font-medium">
        {item.label}
      </TooltipContent>
    </Tooltip>
  )
}

function UserFooter({ collapsed, logout, user }: { collapsed: boolean; logout: () => void; user: User }) {
  const initials = `${user.first_name[0]}${user.last_name[0]}`
  const logoutButton = (
    <button
      onClick={logout}
      className="flex shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive h-9 w-9"
    >
      <LogOut className="h-4 w-4" />
    </button>
  )

  return (
    <div className="border-t border-border p-3">
      <div className={cn("flex items-center", collapsed ? "justify-center flex-col gap-3" : "justify-between")}>
        <div className={cn("flex items-center gap-3 min-w-0", collapsed && "justify-center")}>
          <Avatar className="h-9 w-9 shrink-0 ring-1 ring-border">
            <AvatarImage src={user.image_url} alt={user.first_name} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold text-foreground">
                {user.first_name} {user.last_name}
              </span>
              <span className="text-xs text-muted-foreground capitalize">
                {user.system_role.toLowerCase().replace("_", " ")}
              </span>
            </div>
          )}
        </div>
        
        {collapsed ? (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>{logoutButton}</TooltipTrigger>
            <TooltipContent side="right" className="text-xs">Logout</TooltipContent>
          </Tooltip>
        ) : (
          logoutButton
        )}
      </div>
    </div>
  )
}

export function Sidebar() {
  const { user, logout } = useAuthStore()
  const [collapsed, setCollapsed] = useState(false)
  
  const items = user ? DASHBOARD_LINKS[user.system_role] : []
  const sections = useMemo(() => {
    const map = new Map<SidebarSection, SidebarLink[]>()
    for (const item of items) {
      const key = item.section
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(item)
    }
    return map
  }, [items])

  if (!user) return null

  return (
    <TooltipProvider>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-card border-r border-border transition-all duration-300 ease-in-out",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {/* Header */}
        <div className={cn("flex h-16 shrink-0 items-center border-b border-border px-3", collapsed ? "justify-center" : "justify-between")}>
          {!collapsed && <BrandLogo />}
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <button
                onClick={() => setCollapsed((c) => !c)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="text-xs">
              {collapsed ? "Expand sidebar" : "Collapse sidebar"}
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Nav */}
        <nav className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden px-3 py-2 scrollbar-none">
          {Array.from(sections.entries()).map(([section, links]) => (
            <div key={section}>
              {section && <SectionLabel label={section} collapsed={collapsed} />}
              <ul className="space-y-1">
                {links.map((item) => (
                  <li key={item.href}>
                    <NavItem item={item} collapsed={collapsed} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <UserFooter collapsed={collapsed} logout={logout} user={user} />
      </aside>

      {/* Spacer - ensures main content shifts correctly */}
      <div
        className="shrink-0 transition-all duration-300 ease-in-out"
        style={{ width: collapsed ? 64 : 256 }}
      />
    </TooltipProvider>
  )
}