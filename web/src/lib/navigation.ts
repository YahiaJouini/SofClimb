import type { SystemRole } from "@/types/user"
import {
  Chart21,
  ProfileCircle,
  TaskSquare,
  Briefcase,
  BookSaved,
  Setting2,
  People,
  HierarchySquare2,
  CpuCharge,
  DirectInbox,
  ShieldTick,
  FolderCross,
  Data,
  Building3,
  Global,
  MessageQuestion,
} from "iconsax-react"
import type { IconProps } from "iconsax-react"

export type SidebarSection =
  | "Workspace"
  | "Identity"
  | "Mobility"
  | "Growth"
  | "People"
  | "Taxonomy"
  | "System"

export type SidebarLink = {
  label: string
  href: any // LinkProps["to"]
  icon: React.ComponentType<IconProps>
  section: SidebarSection
  disabled?: boolean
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
      label: "My Projects",
      href: "/collaborator/my-projects",
      icon: Briefcase,
      section: "Workspace",
    },
    {
      label: "My Profile",
      href: "/collaborator/profile",
      icon: ProfileCircle,
      section: "Identity",
    },
    {
      label: "Skill Matrix",
      href: "/collaborator/skills",
      icon: TaskSquare,
      section: "Identity",
    },
    {
      label: "Published Projects",
      href: "/collaborator/projects",
      icon: Global,
      section: "Mobility",
    },
    {
      label: "My Applications",
      href: "/collaborator/projects/applications",
      icon: DirectInbox,
      section: "Mobility",
    },
    {
      label: "Training Catalog",
      href: "/collaborator/training-catalog",
      icon: BookSaved,
      section: "Growth",
    },
    {
      label: "AI Insights",
      href: "/under-construction",
      icon: CpuCharge,
      section: "Growth",
      disabled: true,
    },
    {
      label: "Settings",
      href: "/under-construction",
      icon: Setting2,
      section: "System",
      disabled: true,
    },
  ],
  TALENT_MANAGER: [
    {
      label: "Overview",
      href: "/talent-manager/overview",
      icon: Chart21,
      section: "Workspace",
    },
    {
      label: "Talent Pool",
      href: "/talent-manager/users",
      icon: People,
      section: "People",
    },
    {
      label: "Project Missions",
      href: "/talent-manager/projects",
      icon: FolderCross,
      section: "People",
    },
    {
      label: "Application Funnel",
      href: "/talent-manager/applications",
      icon: DirectInbox,
      section: "People",
    },
    {
      label: "AI Matching",
      href: "/under-construction",
      icon: CpuCharge,
      section: "People",
      disabled: true,
    },
    {
      label: "Categories",
      href: "/talent-manager/categories",
      icon: HierarchySquare2,
      section: "Taxonomy",
    },
    {
      label: "Skills Registry",
      href: "/talent-manager/skills",
      icon: Data,
      section: "Taxonomy",
    },
    {
      label: "Skill requests",
      href: "/talent-manager/skill-requests",
      icon: MessageQuestion,
      section: "Taxonomy",
    },
    {
      label: "Training Registry",
      href: "/talent-manager/training-catalog",
      icon: BookSaved,
      section: "Taxonomy",
    },
    {
      label: "Verify Completions",
      href: "/talent-manager/trainings/verification",
      icon: ShieldTick,
      section: "Taxonomy",
    },
    {
      label: "Settings",
      href: "/under-construction",
      icon: Setting2,
      section: "System",
      disabled: true,
    },
  ],
  ADMIN: [
    {
      label: "Dashboard",
      href: "/admin",
      icon: Chart21,
      section: "Workspace",
    },
    {
      label: "User Management",
      href: "/admin/users",
      icon: People,
      section: "System",
    },
    {
      label: "Departments",
      href: "/admin/departments",
      icon: Building3,
      section: "System",
    },
    {
      label: "Job Positions",
      href: "/admin/positions",
      icon: Briefcase,
      section: "System",
    },
    {
      label: "Settings",
      href: "/under-construction",
      icon: Setting2,
      section: "System",
      disabled: true,
    },
  ],
}
