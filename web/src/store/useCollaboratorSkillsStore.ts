import { create } from "zustand"

export type SelectedSkill = {
  id: number
  name: string
  proficiency: number | null
}

type CollaboratorSkillsState = {
  selectedSkills: Record<number, SelectedSkill>
  toggleSkill: (id: number, name: string) => void
  setProficiency: (id: number, proficiency: number | null) => void
  removeSkill: (id: number) => void
  clear: () => void
}

export const useCollaboratorSkillsStore = create<CollaboratorSkillsState>(
  (set) => ({
    selectedSkills: {},

    toggleSkill: (id, name) =>
      set((state) => {
        const next = { ...state.selectedSkills }
        if (next[id]) {
          delete next[id]
        } else {
          next[id] = { id, name, proficiency: null }
        }
        return { selectedSkills: next }
      }),

    setProficiency: (id, proficiency) =>
      set((state) => {
        const next = { ...state.selectedSkills }
        if (next[id]) {
          next[id].proficiency = proficiency
        }
        return { selectedSkills: next }
      }),

    removeSkill: (id) =>
      set((state) => {
        const next = { ...state.selectedSkills }
        delete next[id]
        return { selectedSkills: next }
      }),

    clear: () => set({ selectedSkills: {} }),
  }),
)
