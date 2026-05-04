import { useState, useEffect } from "react"
import { Star1, Flash, Award, ShieldTick, Crown, Verify, Save2 } from "iconsax-react"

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

// Helper to map levels to progressive icons
const getLevelIcon = (level: number, isSelected: boolean) => {
  const color = "currentColor"
  const variant = isSelected ? "Bold" : "Outline"
  
  switch (level) {
    case 1: return <Star1 size="18" variant={variant} color={color} />
    case 2: return <Flash size="18" variant={variant} color={color} />
    case 3: return <Award size="18" variant={variant} color={color} />
    case 4: return <ShieldTick size="18" variant={variant} color={color} />
    case 5: return <Crown size="18" variant={variant} color={color} />
    default: return <Verify size="18" variant={variant} color={color} />
  }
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
      <DrawerContent className="border-border mx-auto flex w-full flex-col rounded-t-3xl border bg-card md:max-w-md">
        
        {/* Pinned Header */}
        <DrawerHeader className="px-6 pt-6 text-left shrink-0">
          <DrawerTitle className="text-xl text-foreground">
            {skillName ?? "Skill"}
          </DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-6 py-2">
          <p className="text-foreground mb-3 text-sm font-medium">
            Proficiency Level{" "}
            {optional && (
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            )}
          </p>
          
          <div className="flex flex-col gap-2">
            {Object.entries(PROFICIENCY_LEVELS).map(([lvl, label]) => {
              const level = parseInt(lvl, 10)
              const isSelected = selectedLevel === level

              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    if (optional) {
                      setSelectedLevel(isSelected ? null : level)
                    } else {
                      setSelectedLevel(level)
                    }
                  }}
                  className={cn(
                    "group flex items-center gap-3 rounded-lg border px-3 py-3 text-left transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "border-primary bg-primary/5 text-foreground shadow-sm"
                      : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:bg-muted/50 hover:text-foreground",
                  )}
                >
                  {/* Number Box */}
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-bold transition-colors",
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground group-hover:bg-muted/80",
                    )}
                  >
                    {level}
                  </span>
                  
                  {/* Label */}
                  <span className="text-sm font-medium flex-1">
                    {label as string}
                  </span>

                  {/* Dynamic Icon */}
                  <div className={cn(
                    "shrink-0 transition-colors duration-200",
                    isSelected ? "text-primary" : "text-muted-foreground/40 group-hover:text-muted-foreground"
                  )}>
                    {getLevelIcon(level, isSelected)}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Pinned Footer */}
        <DrawerFooter className="px-6 pb-6 pt-4 shrink-0 border-t">
          <Button
            className="text-md h-12 w-full gap-2 font-semibold"
            onClick={handleSubmit}
            disabled={
              selectedLevel === currentProficiency ||
              (!optional && selectedLevel === null) ||
              isPending
            }
          >
            <Save2 size="20" variant={isPending ? "Outline" : "Bold"} color="currentColor" />
            {isPending ? "Applying..." : submitLabel}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}