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

import { PROFICIENCY_LEVELS } from "@/config/constants"

type Props = {
  skillName?: string
  open: boolean
  currentProficiency: number | null
  onClose: () => void
  onSubmit: (level: number | null) => void
  isPending?: boolean
  description?: string
  submitLabel?: string
  optional?: boolean
}

export function ProficiencyDrawer({
  skillName,
  open,
  currentProficiency,
  onClose,
  onSubmit,
  isPending,
  description = "Update the proficiency level for this selection.",
  submitLabel = "Apply Proficiency",
  optional = true,
}: Props) {
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null)

  // Sync selected level when drawer opens
  useEffect(() => {
    if (open) {
      setSelectedLevel(currentProficiency)
    }
  }, [open, currentProficiency])

  const handleSubmit = () => {
    onSubmit(selectedLevel)
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      direction="bottom"
    >
      <DrawerContent className="border-border mx-auto flex w-full flex-col rounded-t-3xl border pb-6 md:max-w-md">
        <DrawerHeader className="px-6 pt-6 text-left">
          <DrawerTitle className="text-xl">{skillName ?? "Skill"}</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>

        {/* Proficiency selector */}
        <div className="mt-2 flex-1 px-6">
          <p className="text-foreground mb-3 text-sm font-medium">
            Proficiency Level{" "}
            {optional && (
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            )}
          </p>
          <div className="flex flex-col gap-1.5">
            {Object.entries(PROFICIENCY_LEVELS).map(([lvl, label]) => {
              const level = parseInt(lvl, 10)
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    if (optional) {
                      setSelectedLevel(selectedLevel === level ? null : level)
                    } else {
                      setSelectedLevel(level)
                    }
                  }}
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
                  <span className="text-sm font-medium">{label as string}</span>
                </button>
              )
            })}
          </div>
        </div>

        <DrawerFooter className="px-6 pt-4">
          <Button
            className="text-md h-12 w-full"
            onClick={handleSubmit}
            disabled={
              selectedLevel === currentProficiency ||
              (!optional && selectedLevel === null) ||
              isPending
            }
          >
            {isPending ? "Applying..." : submitLabel}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
