import { create } from "zustand"
import type { Skill } from "@/types/skill"

type SkillDictionaryStore = {
  dict: Record<number, string>
  addSkills: (skills: Skill[]) => void
}

export const useSkillDictionaryStore = create<SkillDictionaryStore>((set) => ({
  dict: {},
  addSkills: (skills) =>
    set((state) => {
      let isChanged = false
      const nextDict = { ...state.dict }
      for (const skill of skills) {
        if (nextDict[skill.id] !== skill.name) {
          nextDict[skill.id] = skill.name
          isChanged = true
        }
      }
      return isChanged ? { dict: nextDict } : state
    }),
}))
