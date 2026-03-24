import type { Role } from "@/types/user"
import {
   Home,
   LayoutDashboard,
   Scroll,
   Settings,
   Users,
} from "lucide-react"

export type SidebarLink = {
   label: string
   href: string
   icon: any
}

export const DASHBOARD_LINKS: Record<Role, SidebarLink[]> = {
   employee: [
      { label: "Overview", href: "/dashboard/employee", icon: Home },
      { label: "Profile", href: "/dashboard/settings/profile", icon: Settings },
   ],
   manager: [
      { label: "Overview", href: "/dashboard/manager", icon: Home },
      { label: "Profile", href: "/dashboard/settings/profile", icon: Settings },
   ],
   hr: [
      { label: "Overview", href: "/dashboard/hr", icon: LayoutDashboard },
      { label: "Users", href: "/dashboard/hr/users", icon: Users },
      { label: "Logs", href: "/dashboard/hr/logs", icon: Scroll },
      { label: "Profile", href: "/dashboard/settings/profile", icon: Settings },
   ],
}