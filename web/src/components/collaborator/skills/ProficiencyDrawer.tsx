import { useState, useEffect } from "react"
import { toast } from "sonner"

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

import {
  useAddSkills,
  useUpdateProficiency,
} from "@/hooks/query/collaborator/useCollaboratorSkills"

import type { Skill } from "@/types/skill"

const PROFICIENCY_LEVELS = [
  { level: 1, label: "Beginner" },
  { level: 2, label: "Elementary" },
  { level: 3, label: "Intermediate" },
  { level: 4, label: "Advanced" },
  { level: 5, label: "Expert" },
] as const

type Props = {
  skill: Skill | null
  isOwned: boolean
  currentProficiency: number | null
  onClose: () => void
}

export function ProficiencyDrawer({
  skill,
  isOwned,
  currentProficiency,
  onClose,
}: Props) {
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null)

  const { mutateAsync: addSkills, isPending: isAdding } = useAddSkills()
  const { mutateAsync: updateProf, isPending: isUpdating } =
    useUpdateProficiency()

  const isPending = isAdding || isUpdating

  // Sync selected level when drawer opens
  useEffect(() => {
    if (skill) {
      setSelectedLevel(currentProficiency)
    }
  }, [skill, currentProficiency])

  const handleSubmit = async () => {
    if (!skill) return

    const toastId = toast.loading(
      isOwned ? "Updating proficiency..." : "Adding skill...",
    )

    try {
      if (isOwned) {
        // Skill already in profile — update proficiency only if one is selected
        if (selectedLevel !== null) {
          await updateProf({
            slug: skill.slug,
            skillId: skill.id,
            payload: { proficiency_level: selectedLevel },
          })
        }
        toast.success("Proficiency updated!", { id: toastId })
      } else {
        // Not in profile — add via bulk API (single skill)
        await addSkills({ skill_ids: [skill.id] })

        // If a proficiency was selected, set it (backend defaults to 1)
        if (selectedLevel !== null && selectedLevel > 1) {
          await updateProf({
            slug: skill.slug,
            skillId: skill.id,
            payload: { proficiency_level: selectedLevel },
          })
        }
        toast.success(`"${skill.name}" added!`, { id: toastId })
      }
      onClose()
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Operation failed."
      toast.error(message, { id: toastId })
    }
  }

  return (
    <Drawer
      open={skill !== null}
      onOpenChange={(open) => !open && onClose()}
      direction="right"
    >
      <DrawerContent className="flex flex-col">
        <DrawerHeader>
          <DrawerTitle>{skill?.name ?? "Skill"}</DrawerTitle>
          <DrawerDescription>
            {isOwned
              ? "Update the proficiency level for this skill."
              : "Add this skill to your profile. Proficiency is optional."}
          </DrawerDescription>
        </DrawerHeader>

        {/* Proficiency selector — optional */}
        <div className="flex-1 px-4">
          <p className="text-foreground mb-3 text-sm font-medium">
            Proficiency Level{" "}
            <span className="text-muted-foreground font-normal">
              (optional)
            </span>
          </p>
          <div className="flex flex-col gap-1.5">
            {PROFICIENCY_LEVELS.map(({ level, label }) => (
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
            ))}
          </div>
        </div>

        <DrawerFooter>
          <Button
            className="w-full"
            onClick={handleSubmit}
            disabled={
              isPending ||
              (isOwned &&
                (selectedLevel === currentProficiency ||
                  selectedLevel === null))
            }
          >
            {isPending
              ? "Saving..."
              : isOwned
                ? "Update Proficiency"
                : "Add Skill"}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
