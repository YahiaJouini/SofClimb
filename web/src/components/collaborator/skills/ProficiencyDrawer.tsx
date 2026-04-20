import { useState, useEffect } from "react"
import { toast } from "sonner"

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet"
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
  const [selectedLevel, setSelectedLevel] = useState<number>(1)

  const { mutateAsync: addSkills, isPending: isAdding } = useAddSkills()
  const { mutateAsync: updateProf, isPending: isUpdating } =
    useUpdateProficiency()

  const isPending = isAdding || isUpdating

  // Sync selected level when drawer opens
  useEffect(() => {
    if (skill) {
      setSelectedLevel(currentProficiency ?? 1)
    }
  }, [skill, currentProficiency])

  const handleSubmit = async () => {
    if (!skill) return

    const toastId = toast.loading(
      isOwned ? "Updating proficiency..." : "Adding skill...",
    )

    try {
      if (isOwned) {
        // Skill already in profile — update proficiency
        await updateProf({
          slug: skill.slug,
          skillId: skill.id,
          payload: { proficiency_level: selectedLevel },
        })
        toast.success("Proficiency updated!", { id: toastId })
      } else {
        // Not in profile — add, then set proficiency if > 1
        await addSkills({ skill_ids: [skill.id] })

        if (selectedLevel > 1) {
          await updateProf({
            slug: skill.slug,
            skillId: skill.id,
            payload: { proficiency_level: selectedLevel },
          })
        }
        toast.success(`"${skill.name}" added with proficiency set!`, {
          id: toastId,
        })
      }
      onClose()
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Operation failed."
      toast.error(message, { id: toastId })
    }
  }

  return (
    <Sheet open={skill !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="flex flex-col">
        <SheetHeader>
          <SheetTitle>{skill?.name ?? "Skill"}</SheetTitle>
          <SheetDescription>
            {isOwned
              ? "Update the proficiency level for this skill."
              : "Set a proficiency level and add this skill to your profile."}
          </SheetDescription>
        </SheetHeader>

        {/* Proficiency selector */}
        <div className="flex-1 px-4">
          <p className="text-foreground mb-3 text-sm font-medium">
            Proficiency Level
          </p>
          <div className="flex flex-col gap-1.5">
            {PROFICIENCY_LEVELS.map(({ level, label }) => (
              <button
                key={level}
                type="button"
                onClick={() => setSelectedLevel(level)}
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

        <SheetFooter>
          <Button
            className="w-full"
            onClick={handleSubmit}
            disabled={
              isPending || (isOwned && selectedLevel === currentProficiency)
            }
          >
            {isPending
              ? "Saving..."
              : isOwned
                ? "Update Proficiency"
                : "Add Skill"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
