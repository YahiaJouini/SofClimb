import { create } from "zustand"

import type { Skill } from "@/types/skill"

type DialogState =
  | { mode: null }
  | { mode: "create" }
  | { mode: "edit"; skill: Skill }

type SkillsPageState = {
  activeCategoryId: number | null
  setActiveCategoryId: (id: number | null) => void

  dialog: DialogState
  openCreateDialog: () => void
  openEditDialog: (skill: Skill) => void
  closeDialog: () => void

  pendingDeleteId: number | null
  requestDelete: (id: number) => void
  clearDelete: () => void
}

export const useSkillsPageStore = create<SkillsPageState>((set) => ({
  activeCategoryId: null,
  setActiveCategoryId: (id) => set({ activeCategoryId: id }),

  dialog: { mode: null },
  openCreateDialog: () => set({ dialog: { mode: "create" } }),
  openEditDialog: (skill) => set({ dialog: { mode: "edit", skill } }),
  closeDialog: () => set({ dialog: { mode: null } }),

  pendingDeleteId: null,
  requestDelete: (id) => set({ pendingDeleteId: id }),
  clearDelete: () => set({ pendingDeleteId: null }),
}))
