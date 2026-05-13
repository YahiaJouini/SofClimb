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
      label: "My CV",
      href: "/under-construction",
      icon: Data,
      section: "Identity",
      disabled: true,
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
  HR: [
    {
      label: "Overview",
      href: "/hr/overview",
      icon: Chart21,
      section: "Workspace",
    },
    {
      label: "Talent Pool",
      href: "/hr/users",
      icon: People,
      section: "People",
    },
    {
      label: "Project Missions",
      href: "/hr/projects",
      icon: FolderCross,
      section: "People",
    },
    {
      label: "Application Funnel",
      href: "/hr/applications",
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
      href: "/hr/categories",
      icon: HierarchySquare2,
      section: "Taxonomy",
    },
    {
      label: "Skills Registry",
      href: "/hr/skills",
      icon: Data,
      section: "Taxonomy",
    },
    {
      label: "Skill requests",
      href: "/hr/skill-requests",
      icon: MessageQuestion,
      section: "Taxonomy",
    },
    {
      label: "Training Registry",
      href: "/hr/training-catalog",
      icon: BookSaved,
      section: "Taxonomy",
    },
    {
      label: "Verify Completions",
      href: "/hr/trainings/verification",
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