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
  ListChecks,
  Settings,
  Layers,
  ClipboardList,
  GraduationCap,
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
  children?: Omit<SidebarLink, "section" | "icon" | "children">[]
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
      label: "My Applications",
      href: "/collaborator/projects/applications",
      icon: ClipboardList,
      section: "AI & Projects",
    },
    {
      label: "Training Catalog",
      href: "/collaborator/training-catalog",
      icon: GraduationCap,
      section: "Profile",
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
      href: "/hr/users",
      icon: Users,
      section: "Workforce",
    },
    {
      label: "Categories",
      href: "/hr/categories",
      icon: Layers,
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
      label: "Staffing Funnel",
      href: "/hr/applications",
      icon: Layers,
      section: "Staffing",
    },
    {
      label: "AI Recommendations",
      href: "/hr/ai-recommendations",
      icon: Lightbulb,
      section: "Staffing",
    },
    {
      label: "Training Catalog",
      href: "/hr/training-catalog",
      icon: GraduationCap,
      section: "Workforce",
    },
    {
      label: "Verifications",
      href: "/hr/verifications",
      icon: ShieldCheck,
      section: "Staffing",
    },
    {
      label: "Settings",
      href: "/hr/settings",
      icon: Settings,
      section: "Account",
    },
  ],
  ADMIN: [],
}
