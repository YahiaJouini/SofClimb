import { useState, useEffect } from "react"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
} from "@/components/ui/drawer"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { PROFICIENCY_LEVELS } from "@/constants/proficiency"
import type { Skill } from "@/types/skill"
import { useCollaboratorSkillsStore } from "@/store/useCollaboratorSkillsStore"

type Props = {
  skill: Skill | null
  currentProficiency: number | null
  onClose: () => void
}

export function ProficiencyDrawer({
  skill,
  currentProficiency,
  onClose,
}: Props) {
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null)
  const setProficiency = useCollaboratorSkillsStore((s) => s.setProficiency)

  // Sync selected level when drawer opens
  useEffect(() => {
    if (skill) {
      setSelectedLevel(currentProficiency)
    }
  }, [skill, currentProficiency])

  const handleSubmit = () => {
    if (!skill) return
    setProficiency(skill.id, selectedLevel)
    onClose()
  }

  return (
    <Drawer
      open={skill !== null}
      onOpenChange={(open) => !open && onClose()}
      direction="bottom"
    >
      <DrawerContent className="flex flex-col mx-auto w-full md:max-w-md pb-6 rounded-t-[1.5rem]">
        <DrawerHeader className="text-left px-6 pt-6">
          <DrawerTitle className="text-xl">{skill?.name ?? "Skill"}</DrawerTitle>
          <DrawerDescription>
            Update the proficiency level for this selection.
          </DrawerDescription>
        </DrawerHeader>

        {/* Proficiency selector — optional */}
        <div className="flex-1 px-6 mt-2">
          <p className="text-foreground mb-3 text-sm font-medium">
            Proficiency Level{" "}
            <span className="text-muted-foreground font-normal">
              (optional)
            </span>
          </p>
          <div className="flex flex-col gap-1.5">
            {Object.entries(PROFICIENCY_LEVELS).map(([lvl, label]) => {
              const level = parseInt(lvl, 10)
              return (
              <button
                key={level}
                type="button"
                onClick={() =>
                  setSelectedLevel(selectedLevel === level ? null : level)
                }
                className={cn(
                  "flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-all",
                  selectedLevel === level
                    ? "border-primary bg-primary/5 text-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:bg-muted/50",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold transition-colors",
                    selectedLevel === level
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {level}
                </span>
                <span className="text-sm font-medium">{label}</span>
              </button>
            )})}
          </div>
        </div>

        <DrawerFooter className="px-6 pt-4">
          <Button
            className="w-full text-md h-12"
            onClick={handleSubmit}
            disabled={selectedLevel === currentProficiency}
          >
            Apply Proficiency
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
