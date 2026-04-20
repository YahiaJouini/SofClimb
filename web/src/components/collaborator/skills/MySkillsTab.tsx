import { useState } from "react"
import { Inbox, AlertCircle, Trash2, Settings2 } from "lucide-react"
import { toast } from "sonner"

import Loader from "@/components/svg/Loader"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import {
  useMySkills,
  useRemoveSkills,
  useUpdateProficiency,
} from "@/hooks/query/collaborator/useCollaboratorSkills"
import { PROFICIENCY_LEVELS } from "@/constants/proficiency"
import { useCollaboratorSkillsStore } from "@/store/useCollaboratorSkillsStore"
import type { CollaboratorSkill } from "@/types/collaborator/collaborator-skill"
import { ProficiencyDrawer } from "./ProficiencyDrawer"
import { SkillPillBase } from "./SkillPillBase"

function OwnedSkillPill({
  skill,
  onEdit,
}: {
  skill: CollaboratorSkill
  onEdit: () => void
}) {
  const [deleteOpen, setDeleteOpen] = useState(false)
  const isSelected = useCollaboratorSkillsStore(
    (s) => !!s.selectedSkills[skill.id],
  )
  const toggleSkill = useCollaboratorSkillsStore((s) => s.toggleSkill)
  const { mutateAsync: removeSkills, isPending } = useRemoveSkills()

  const id = skill.id

  return (
    <>
      <SkillPillBase
        name={skill.name}
        isSelected={isSelected}
        onClick={() => toggleSkill(id, skill.name)}
        selectedVariant="destructive"
        subtitle={
          <span className="bg-primary/10 text-primary inline-flex shrink-0 items-center rounded-md border border-transparent px-1.5 py-0.5 text-[10px] font-semibold transition-colors">
            {PROFICIENCY_LEVELS[skill.proficiency_level] ??
              `Lv.${skill.proficiency_level}`}
          </span>
        }
      >
        {!isSelected && (
          <div className="flex shrink-0 items-center gap-2 transition-opacity">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onEdit()
              }}
              className="group/btn border-border/50 bg-background text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground focus:ring-primary flex h-8 w-8 items-center justify-center rounded-md border shadow-sm transition-colors focus:ring-2 focus:ring-offset-1 focus:outline-none"
              title="Edit Proficiency"
            >
              <Settings2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              disabled={isPending}
              onClick={(e) => {
                e.stopPropagation()
                setDeleteOpen(true)
              }}
              className="border-border/50 bg-background text-muted-foreground hover:border-destructive/20 hover:bg-destructive/10 hover:text-destructive focus:ring-destructive flex h-8 w-8 items-center justify-center rounded-md border shadow-sm transition-colors focus:ring-2 focus:ring-offset-1 focus:outline-none"
              title="Remove Skill"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </SkillPillBase>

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
  const [editingSkill, setEditingSkill] = useState<CollaboratorSkill | null>(
    null,
  )
  const { mutateAsync: updateProficiency, isPending: isUpdating } =
    useUpdateProficiency()

  const handleUpdateProficiency = async (level: number | null) => {
    if (!editingSkill || level === null) return
    const toastId = toast.loading("Updating proficiency...")
    try {
      await updateProficiency({
        slug: editingSkill.slug,
        skillId: editingSkill.id,
        payload: { proficiency_level: level },
      })
      toast.success("Proficiency updated!", { id: toastId })
      setEditingSkill(null)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update."
      toast.error(message, { id: toastId })
    }
  }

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
        <span className="text-sm font-medium">Failed to load your skills.</span>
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
          <p className="text-foreground text-sm font-semibold">No skills yet</p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            Head to the "Browse &amp; Add" tab to start building your skill
            profile.
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="mb-16 flex-1 overflow-y-auto p-4 md:p-6">
        <div className="space-y-6">
          {Object.entries(skills).map(([category, categorySkills]) => (
            <div key={category}>
              <h3 className="text-muted-foreground mb-3 pl-1 text-xs font-semibold tracking-wider uppercase">
                {category}
              </h3>
              <div
                className="grid gap-3"
                style={{
                  gridTemplateColumns: "repeat(auto-fill, minmax(14rem, 1fr))",
                }}
              >
                {categorySkills.map((skill) => (
                  <OwnedSkillPill
                    key={skill.slug}
                    skill={skill}
                    onEdit={() => setEditingSkill(skill)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <ProficiencyDrawer
        open={editingSkill !== null}
        skillName={editingSkill?.name}
        description="Update your proficiency level for this skill."
        submitLabel="Update Proficiency"
        currentProficiency={editingSkill?.proficiency_level ?? null}
        onClose={() => setEditingSkill(null)}
        isPending={isUpdating}
        optional={false}
        onSubmit={handleUpdateProficiency}
      />
    </>
  )
}
