import type { Role } from "@/types/user"
import type { LinkProps } from "@tanstack/react-router"
import { Home, LayoutDashboard, Scroll, Settings, Users } from "lucide-react"

export type SidebarLink = {
  label: string
  href: LinkProps["to"]
  icon: any
}

export const DASHBOARD_LINKS: Record<Role, SidebarLink[]> = {
  COLLABORATOR: [
    { label: "Overview", href: "/collaborator/overview", icon: Home },
    { label: "Profile", href: "/collaborator/overview", icon: Settings },
  ],
  HR: [
    { label: "Overview", href: "/hr/overview", icon: LayoutDashboard },
    { label: "Users", href: "/hr/overview", icon: Users },
    { label: "Logs", href: "/hr/overview", icon: Scroll },
    { label: "Profile", href: "/hr/overview", icon: Settings },
  ],
}
