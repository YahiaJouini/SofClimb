import type { SystemRole } from "@/types/user"
import {
  Category2,
  Chart21,
  Briefcase,
  FolderOpen,
  Layer,
  People,
  Task,
  Setting2,
  Lamp,
  ClipboardText,
  Teacher,
  ShieldTick,
  ProfileCircle,
  Magicpen,
  DocumentText,
} from "iconsax-react"

import type { IconProps } from "iconsax-react"

export type SidebarSection =
  | "Workspace"
  | "Profile"
  | "Learning & Growth"
  | "AI & Projects"
  | "Account"
  | "Workforce"
  | "Training & Development"
  | "Staffing"
  | "System Governance"
  | "Master Data"

export type SidebarLink = {
  label: string
  href: any // LinkProps["to"]
  icon: React.ComponentType<IconProps>
  section: SidebarSection
  children?: Omit<SidebarLink, "section" | "icon" | "children">[]
}

export const DASHBOARD_LINKS: Record<SystemRole, SidebarLink[]> = {
  COLLABORATOR: [
    {
      label: "Overview",
      href: "/collaborator/overview",
      icon: Chart21,
      section: "Workspace",
    },
    {
      label: "My Profile",
      href: "/collaborator/profile",
      icon: ProfileCircle,
      section: "Profile",
    },
    {
      label: "My Skills",
      href: "/collaborator/skills",
      icon: Magicpen,
      section: "Profile",
    },
    {
      label: "My CV",
      href: "/collaborator/cv",
      icon: DocumentText,
      section: "Profile",
    },
    {
      label: "Training Catalog",
      href: "/collaborator/training-catalog",
      icon: Teacher,
      section: "Learning & Growth",
    },
    {
      label: "AI Insights",
      href: "/collaborator/ai-insights",
      icon: Lamp,
      section: "AI & Projects",
    },
    {
      label: "Projects",
      href: "/collaborator/projects",
      icon: FolderOpen,
      section: "AI & Projects",
    },
    {
      label: "My Applications",
      href: "/collaborator/projects/applications",
      icon: ClipboardText,
      section: "AI & Projects",
    },
    {
      label: "Settings",
      href: "/collaborator/settings",
      icon: Setting2,
      section: "Account",
    },
  ],
  HR: [
    {
      label: "Overview",
      href: "/hr/overview",
      icon: Chart21,
      section: "Workspace",
    },
    {
      label: "Collaborators",
      href: "/hr/users",
      icon: People,
      section: "Workforce",
    },
    {
      label: "Categories",
      href: "/hr/categories",
      icon: Category2,
      section: "Workforce",
    },
    {
      label: "Skills Repository",
      href: "/hr/skills",
      icon: Task,
      section: "Workforce",
    },
    {
      label: "Job Positions",
      href: "/hr/positions",
      icon: Briefcase,
      section: "Workforce",
    },
    {
      label: "Training Catalog",
      href: "/hr/training-catalog",
      icon: Teacher,
      section: "Training & Development",
    },
    {
      label: "Verify Completions",
      href: "/hr/trainings/verification",
      icon: ShieldTick,
      section: "Training & Development",
    },
    {
      label: "Projects",
      href: "/hr/projects",
      icon: FolderOpen,
      section: "Staffing",
    },
    {
      label: "Staffing Funnel",
      href: "/hr/applications",
      icon: Layer,
      section: "Staffing",
    },
    {
      label: "AI Recommendations",
      href: "/hr/ai-recommendations",
      icon: Lamp,
      section: "Staffing",
    },
    {
      label: "Settings",
      href: "/hr/settings",
      icon: Setting2,
      section: "Account",
    },
  ],
  ADMIN: [],
}
