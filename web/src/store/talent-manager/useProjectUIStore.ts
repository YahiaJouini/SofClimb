import { create } from "zustand"
import type { ProjectRole } from "@/types/project"
import type { CollaboratorTiny } from "@/types/collaborator"
import type { RosterMember } from "@/types/talent-manager/project"

type ProjectUIState = {
  // Modal visibility
  showRoleDialog: boolean
  showArchiveConfirm: boolean
  showTeamRoster: boolean

  // Active entities being acted upon
  activeRole: ProjectRole | null
  editingRole: ProjectRole | null
  assigningRole: ProjectRole | null
  viewingAppsRole: ProjectRole | null
  cancellingRoleId: number | null

  // Unassign state (from role card or roster)
  unassigningInfo: {
    roleId: number
    collaborator: CollaboratorTiny
  } | null

  // Unassign from roster (includes assignment_id)
  unassigningRosterMember: RosterMember | null

  // Actions
  openCreateRole: () => void
  openEditRole: (role: ProjectRole) => void
  openAssignRole: (role: ProjectRole) => void
  openApplications: (role: ProjectRole) => void
  openCancelConfirm: (roleId: number) => void
  openArchiveConfirm: () => void
  openUnassignConfirm: (roleId: number, collaborator: CollaboratorTiny) => void
  openRosterUnassign: (member: RosterMember) => void
  openTeamRoster: () => void

  closeAll: () => void
  onOpenChangeRoleDialog: (open: boolean) => void
  onOpenChangeArchiveConfirm: (open: boolean) => void
}

export const useProjectUIStore = create<ProjectUIState>((set) => ({
  showRoleDialog: false,
  showArchiveConfirm: false,
  showTeamRoster: false,

  activeRole: null,
  editingRole: null,
  assigningRole: null,
  viewingAppsRole: null,
  cancellingRoleId: null,
  unassigningInfo: null,
  unassigningRosterMember: null,

  openCreateRole: () => set({ showRoleDialog: true, editingRole: null }),

  openEditRole: (role) => set({ editingRole: role, showRoleDialog: false }),

  openAssignRole: (role) => set({ assigningRole: role }),

  openApplications: (role) => set({ viewingAppsRole: role }),

  openCancelConfirm: (roleId) => set({ cancellingRoleId: roleId }),

  openArchiveConfirm: () => set({ showArchiveConfirm: true }),

  openUnassignConfirm: (roleId, collaborator) =>
    set({ unassigningInfo: { roleId, collaborator } }),

  openRosterUnassign: (member) =>
    set({ unassigningRosterMember: member }),

  openTeamRoster: () => set({ showTeamRoster: true }),

  closeAll: () =>
    set({
      showRoleDialog: false,
      showArchiveConfirm: false,
      showTeamRoster: false,
      activeRole: null,
      editingRole: null,
      assigningRole: null,
      viewingAppsRole: null,
      cancellingRoleId: null,
      unassigningInfo: null,
      unassigningRosterMember: null,
    }),

  onOpenChangeRoleDialog: (open) =>
    set({ showRoleDialog: open, editingRole: open ? undefined : null }),

  onOpenChangeArchiveConfirm: (open) => set({ showArchiveConfirm: open }),
}))
