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
  setMultipleSkills: (skills: { id: number; name: string }[], selected: boolean) => void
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

    setMultipleSkills: (skills, selected) =>
      set((state) => {
        const next = { ...state.selectedSkills }
        if (selected) {
          skills.forEach((s) => {
            if (!next[s.id]) {
              next[s.id] = { id: s.id, name: s.name, proficiency: null }
            }
          })
        } else {
          skills.forEach((s) => {
            delete next[s.id]
          })
        }
        return { selectedSkills: next }
      }),
  }),
)
