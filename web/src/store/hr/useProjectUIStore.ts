import { create } from "zustand"
import type { ProjectRole } from "@/types/hr/project"

type ProjectUIState = {
  // Modal visibility
  showRoleDialog: boolean
  showArchiveConfirm: boolean

  // Active entities being acted upon
  activeRole: ProjectRole | null
  editingRole: ProjectRole | null
  assigningRole: ProjectRole | null
  viewingAppsRole: ProjectRole | null
  cancellingRoleId: number | null

  // Actions
  openCreateRole: () => void
  openEditRole: (role: ProjectRole) => void
  openAssignRole: (role: ProjectRole) => void
  openApplications: (role: ProjectRole) => void
  openCancelConfirm: (roleId: number) => void
  openArchiveConfirm: () => void

  closeAll: () => void
  onOpenChangeRoleDialog: (open: boolean) => void
  onOpenChangeArchiveConfirm: (open: boolean) => void
}

export const useProjectUIStore = create<ProjectUIState>((set) => ({
  showRoleDialog: false,
  showArchiveConfirm: false,

  activeRole: null,
  editingRole: null,
  assigningRole: null,
  viewingAppsRole: null,
  cancellingRoleId: null,

  openCreateRole: () => set({ showRoleDialog: true, editingRole: null }),

  openEditRole: (role) => set({ editingRole: role, showRoleDialog: false }),

  openAssignRole: (role) => set({ assigningRole: role }),

  openApplications: (role) => set({ viewingAppsRole: role }),

  openCancelConfirm: (roleId) => set({ cancellingRoleId: roleId }),

  openArchiveConfirm: () => set({ showArchiveConfirm: true }),

  closeAll: () =>
    set({
      showRoleDialog: false,
      showArchiveConfirm: false,
      activeRole: null,
      editingRole: null,
      assigningRole: null,
      viewingAppsRole: null,
      cancellingRoleId: null,
    }),

  onOpenChangeRoleDialog: (open) =>
    set({ showRoleDialog: open, editingRole: open ? undefined : null }),

  onOpenChangeArchiveConfirm: (open) => set({ showArchiveConfirm: open }),
}))
