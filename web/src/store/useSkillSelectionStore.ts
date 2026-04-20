import { create } from "zustand"

type SkillEntry = {
  id: number
  name: string
}

type SkillSelectionState = {
  /** Map of skill_id → skill_name for selected skills */
  selected: Map<number, string>

  toggle: (entry: SkillEntry) => void
  remove: (id: number) => void
  clear: () => void
  isSelected: (id: number) => boolean
  ids: () => number[]
  entries: () => SkillEntry[]
}

export const useSkillSelectionStore = create<SkillSelectionState>(
  (set, get) => ({
    selected: new Map(),

    toggle: ({ id, name }) =>
      set((state) => {
        const next = new Map(state.selected)
        if (next.has(id)) {
          next.delete(id)
        } else {
          next.set(id, name)
        }
        return { selected: next }
      }),

    remove: (id) =>
      set((state) => {
        const next = new Map(state.selected)
        next.delete(id)
        return { selected: next }
      }),

    clear: () => set({ selected: new Map() }),

    isSelected: (id) => get().selected.has(id),

    ids: () => Array.from(get().selected.keys()),

    entries: () =>
      Array.from(get().selected.entries()).map(([id, name]) => ({
        id,
        name,
      })),
  }),
)
