import type { SystemRole } from "@/types/user"
import {
  Chart21,
  ProfileCircle,
  TaskSquare,
  Briefcase,
  BookSaved,
  People,
  HierarchySquare2,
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
  | "Dashboard"
  | "Profile & Skills"
  | "Projects"
  | "Growth"
  | "Staffing"
  | "Taxonomy"
  | "Training"
  | "Administration"

export type SidebarLink = {
  label: string
  href: any // LinkProps["to"]
  icon: React.ComponentType<IconProps>
  section: SidebarSection
}

export const DASHBOARD_LINKS: Record<SystemRole, SidebarLink[]> = {
  COLLABORATOR: [
    // Dashboard
    {
      label: "Overview",
      href: "/collaborator/overview",
      icon: Chart21,
      section: "Dashboard",
    },
    // Profile & Skills
    {
      label: "My Profile",
      href: "/collaborator/profile",
      icon: ProfileCircle,
      section: "Profile & Skills",
    },
    {
      label: "Skill Matrix",
      href: "/collaborator/skills",
      icon: TaskSquare,
      section: "Profile & Skills",
    },
    // Projects
    {
      label: "My Projects",
      href: "/collaborator/my-projects",
      icon: Briefcase,
      section: "Projects",
    },
    {
      label: "Published Projects",
      href: "/collaborator/projects",
      icon: Global,
      section: "Projects",
    },
    {
      label: "My Applications",
      href: "/collaborator/projects/applications",
      icon: DirectInbox,
      section: "Projects",
    },
    // Growth
    {
      label: "Training Catalog",
      href: "/collaborator/training-catalog",
      icon: BookSaved,
      section: "Growth",
    },
  ],
  TALENT_MANAGER: [
    // Dashboard
    {
      label: "Overview",
      href: "/talent-manager/overview",
      icon: Chart21,
      section: "Dashboard",
    },
    // Staffing
    {
      label: "Talent Pool",
      href: "/talent-manager/users",
      icon: People,
      section: "Staffing",
    },
    {
      label: "Project Missions",
      href: "/talent-manager/projects",
      icon: FolderCross,
      section: "Staffing",
    },
    {
      label: "Applications",
      href: "/talent-manager/applications",
      icon: DirectInbox,
      section: "Staffing",
    },
    // Taxonomy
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
      label: "Skill Requests",
      href: "/talent-manager/skill-requests",
      icon: MessageQuestion,
      section: "Taxonomy",
    },
    // Training
    {
      label: "Training Catalog",
      href: "/talent-manager/training-catalog",
      icon: BookSaved,
      section: "Training",
    },
    {
      label: "Verify Completions",
      href: "/talent-manager/trainings/verification",
      icon: ShieldTick,
      section: "Training",
    },
  ],
  ADMIN: [
    // Dashboard
    {
      label: "Dashboard",
      href: "/admin",
      icon: Chart21,
      section: "Dashboard",
    },
    // Administration
    {
      label: "User Management",
      href: "/admin/users",
      icon: People,
      section: "Administration",
    },
    {
      label: "Departments",
      href: "/admin/departments",
      icon: Building3,
      section: "Administration",
    },
    {
      label: "Job Positions",
      href: "/admin/positions",
      icon: Briefcase,
      section: "Administration",
    },
  ],
}
