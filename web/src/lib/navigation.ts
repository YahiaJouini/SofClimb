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
} from "iconsax-react"
import type { IconProps } from "iconsax-react"

export type SidebarSection =
  | "Workspace"
  | "Identity"
  | "Mobility"
  | "Staffing"
  | "Taxonomy"
  | "System"

export type SidebarLink = {
  label: string
  href: any // LinkProps["to"]
  icon: React.ComponentType<IconProps>
  section: SidebarSection
}

export const DASHBOARD_LINKS: Record<SystemRole, SidebarLink[]> = {
  COLLABORATOR: [
    {
      label: "Dashboard",
      href: "/collaborator/overview",
      icon: Chart21,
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
    },
    {
      label: "Internal Market",
      href: "/collaborator/projects",
      icon: Briefcase,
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
      section: "Mobility",
    },
    {
      label: "AI Insights",
      href: "/under-construction",
      icon: CpuCharge,
      section: "Mobility",
    },
    {
      label: "Settings",
      href: "/under-construction",
      icon: Setting2,
      section: "System",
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
      section: "Staffing",
    },
    {
      label: "Project Missions",
      href: "/hr/projects",
      icon: FolderCross,
      section: "Staffing",
    },
    {
      label: "Applicant Pipeline",
      href: "/hr/applications",
      icon: DirectInbox,
      section: "Staffing",
    },
    {
      label: "AI Matching",
      href: "/under-construction",
      icon: CpuCharge,
      section: "Staffing",
    },
    {
      label: "Categories",
      href: "/hr/categories",
      icon: HierarchySquare2,
      section: "Taxonomy",
    },
    {
      label: "Master Skills",
      href: "/hr/skills",
      icon: Data,
      section: "Taxonomy",
    },
    {
      label: "Job Architecture",
      href: "/hr/positions",
      icon: Briefcase,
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
    },
  ],
}