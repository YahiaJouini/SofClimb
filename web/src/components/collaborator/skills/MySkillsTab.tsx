import { useState } from "react"
import { Inbox, AlertCircle, Trash2 } from "lucide-react"

import Loader from "@/components/svg/Loader"
import { Badge } from "@/components/ui/badge"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { useMySkills, useRemoveSkills } from "@/hooks/query/collaborator/useCollaboratorSkills"
import { PROFICIENCY_LEVELS } from "@/constants/proficiency"
import { cn } from "@/lib/utils"
import { useCollaboratorSkillsStore } from "@/store/useCollaboratorSkillsStore"
import type { CollaboratorSkill } from "@/types/collaborator/collaborator-skill"

function OwnedSkillPill({ skill }: { skill: CollaboratorSkill }) {
  const [deleteOpen, setDeleteOpen] = useState(false)
  const isSelected = useCollaboratorSkillsStore((s) => !!s.selectedSkills[skill.id])
  const toggleSkill = useCollaboratorSkillsStore((s) => s.toggleSkill)
  const { mutateAsync: removeSkills, isPending } = useRemoveSkills()

  const id = skill.id

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => toggleSkill(id, skill.name)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            toggleSkill(id, skill.name)
          }
        }}
        className={cn(
          "group flex items-center justify-between rounded-xl border px-3 py-2 transition-all duration-200 cursor-pointer select-none",
          isSelected
            ? "border-destructive/60 bg-destructive/5 ring-1 ring-destructive/20"
            : "border-border/60 bg-card hover:bg-muted/40",
        )}
      >
        <span className="min-w-0 truncate text-sm font-medium text-foreground">
          {skill.name}
        </span>
        <div className="flex items-center gap-2">
          {!isSelected && (
            <Badge variant="outline" className="shrink-0 text-[10px] bg-background">
              {PROFICIENCY_LEVELS[skill.proficiency_level] ?? `Lv.${skill.proficiency_level}`}
            </Badge>
          )}

          <button
            type="button"
            disabled={isPending}
            onClick={(e) => {
              e.stopPropagation()
              setDeleteOpen(true)
            }}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-background text-muted-foreground border border-border/50 transition-colors hover:bg-destructive hover:text-destructive-foreground focus:outline-none focus:ring-2 focus:ring-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Remove "${skill.name}"?`}
        description="This will permanently delete this skill and its proficiency from your profile."
        confirmText="Remove Skill"
        onConfirm={async () => {
          await removeSkills({ skill_ids: [id] })
        }}
      />
    </>
  )
}

export function MySkillsTab() {
  const { data: skills, isLoading, isError } = useMySkills()


  if (isLoading) {
    return (
      <div className="text-muted-foreground flex flex-1 flex-col items-center justify-center gap-3">
        <Loader />
        <span className="text-xs">Loading your skills...</span>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <AlertCircle className="h-6 w-6" />
        <span className="text-sm font-medium">
          Failed to load your skills.
        </span>
      </div>
    )
  }

  if (!skills || Object.keys(skills).length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
          <Inbox className="text-muted-foreground h-6 w-6" />
        </div>
        <div className="text-center">
          <p className="text-foreground text-sm font-semibold">
            No skills yet
          </p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            Head to the "Browse &amp; Add" tab to start building your skill
            profile.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="space-y-5">
        {Object.entries(skills).map(([category, categorySkills]) => (
          <div key={category}>
            <h3 className="text-muted-foreground mb-2 text-xs font-semibold uppercase tracking-wider">
              {category}
            </h3>
            <div
              className="grid gap-2"
              style={{
                gridTemplateColumns:
                  "repeat(auto-fill, minmax(14rem, 1fr))",
              }}
            >
              {categorySkills.map((skill) => (
                <OwnedSkillPill key={skill.slug} skill={skill} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
