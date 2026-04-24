import type { SystemRole } from "@/types/user"
import {
  LayoutDashboard,
  UserCircle,
  Sparkles,
  FileText,
  Lightbulb,
  FolderKanban,
  Users,
  Briefcase,
  ClipboardList,
  ListChecks,
  Settings,
  Layers,
  ShieldCheck,
} from "lucide-react"

export type SidebarSection =
  | "Workspace"
  | "Profile"
  | "AI & Projects"
  | "Account"
  | "Workforce"
  | "Staffing"
  | "System Governance"
  | "Master Data"

export type SidebarLink = {
  label: string
  href: any // LinkProps["to"]
  icon: React.ComponentType<{ className?: string }>
  section: SidebarSection
}

export const DASHBOARD_LINKS: Record<SystemRole, SidebarLink[]> = {
  COLLABORATOR: [
    {
      label: "Overview",
      href: "/collaborator/overview",
      icon: LayoutDashboard,
      section: "Workspace",
    },
    {
      label: "My Profile",
      href: "/collaborator/profile",
      icon: UserCircle,
      section: "Profile",
    },
    {
      label: "My Skills",
      href: "/collaborator/skills",
      icon: Sparkles,
      section: "Profile",
    },
    {
      label: "My CV",
      href: "/collaborator/cv",
      icon: FileText,
      section: "Profile",
    },
    {
      label: "AI Insights",
      href: "/collaborator/ai-insights",
      icon: Lightbulb,
      section: "AI & Projects",
    },
    {
      label: "Projects",
      href: "/collaborator/projects",
      icon: FolderKanban,
      section: "AI & Projects",
    },
    {
      label: "Settings",
      href: "/collaborator/settings",
      icon: Settings,
      section: "Account",
    },
  ],
  HR: [
    {
      label: "Overview",
      href: "/hr/overview",
      icon: LayoutDashboard,
      section: "Workspace",
    },
    {
      label: "Collaborators",
      href: "/hr/collaborators",
      icon: Users,
      section: "Workforce",
    },
    {
      label: "Skills Repository",
      href: "/hr/skills",
      icon: ListChecks,
      section: "Workforce",
    },
    {
      label: "Job Positions",
      href: "/hr/positions",
      icon: Briefcase,
      section: "Workforce",
    },
    {
      label: "Projects",
      href: "/hr/projects",
      icon: FolderKanban,
      section: "Staffing",
    },
    {
      label: "Applications",
      href: "/hr/applications",
      icon: ClipboardList,
      section: "Staffing",
    },
    {
      label: "AI Recommendations",
      href: "/hr/ai-recommendations",
      icon: Lightbulb,
      section: "Staffing",
    },
    {
      label: "Settings",
      href: "/hr/settings",
      icon: Settings,
      section: "Account",
    },
  ],
  ADMIN: [
    {
      label: "System Overview",
      href: "/admin/overview",
      icon: LayoutDashboard,
      section: "Workspace",
    },
    {
      label: "User Management",
      href: "/admin/users",
      icon: Users,
      section: "System Governance",
    },
    {
      label: "Role Audit",
      href: "/admin/roles",
      icon: ShieldCheck,
      section: "System Governance",
    },
    {
      label: "Category Management",
      href: "/admin/categories",
      icon: Layers,
      section: "Master Data",
    },
    {
      label: "Global Skills List",
      href: "/admin/skills",
      icon: ListChecks,
      section: "Master Data",
    },
    {
      label: "System Settings",
      href: "/admin/settings",
      icon: Settings,
      section: "Account",
    },
  ],
}
