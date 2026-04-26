import { useMemo, useState } from "react"
import { Inbox, AlertCircle, Trash2, Settings2 } from "lucide-react"
import { toast } from "react-hot-toast"

import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import Pagination from "@/components/global/Pagination"
import {
  useMySkills,
  useRemoveSkills,
  useUpdateProficiency,
} from "@/hooks/query/collaborator/useCollaboratorSkills"
import { PROFICIENCY_LEVELS } from "@/config/constants"
import { useCollaboratorSkillsStore } from "@/store/useCollaboratorSkillsStore"
import type { CollaboratorSkill } from "@/types/collaborator/collaborator-skill"
import { ProficiencyDrawer } from "./ProficiencyDrawer"
import { SkillPillBase } from "./SkillPillBase"
import { MySkillsSkeleton } from "@/components/skeleton/MySkillsSkeleton"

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
        resourceName={skill.name}
        title={`Remove "${skill.name}"?`}
        description="This will permanently delete this skill and its proficiency from your profile."
        confirmText="Remove Skill"
        successMessage="Skill removed successfully"
        onConfirm={() => removeSkills({ skill_ids: [id] })}
      />
    </>
  )
}

type Props = {
  page: number
  size: number
  onPageChange: (page: number) => void
}

export function MySkillsTab({ page, size, onPageChange }: Props) {
  const { data: skillsPage, isLoading, isError } = useMySkills({ page, size })
  const skills = skillsPage?.items ?? []
  const [editingSkill, setEditingSkill] = useState<CollaboratorSkill | null>(
    null,
  )
  const { mutateAsync: updateProficiency, isPending: isUpdating } =
    useUpdateProficiency()

  const groupedSkills = useMemo(() => {
    const groups = new Map<
      number,
      {
        category: CollaboratorSkill["category"]
        items: CollaboratorSkill[]
      }
    >()

    for (const skill of skills) {
      const existing = groups.get(skill.category.id)
      if (existing) {
        existing.items.push(skill)
      } else {
        groups.set(skill.category.id, {
          category: skill.category,
          items: [skill],
        })
      }
    }

    return Array.from(groups.values())
  }, [skills])

  const handleUpdateProficiency = async (level: number | null) => {
    if (!editingSkill || level === null) return
    const toastId = toast.loading("Updating proficiency...")
    try {
      await updateProficiency({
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
    return <MySkillsSkeleton />
  }

  if (isError) {
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <AlertCircle className="h-6 w-6" />
        <span className="text-sm font-medium">Failed to load your skills.</span>
      </div>
    )
  }

  if (skills.length === 0) {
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
      <div className="mb-8">
        <div className="space-y-6">
          {groupedSkills.map((group) => (
            <div key={group.category.id}>
              <h3 className="text-muted-foreground mb-3 pl-1 text-xs font-semibold tracking-wider uppercase">
                {group.category.name}
              </h3>
              <div
                className="grid gap-3"
                style={{
                  gridTemplateColumns: "repeat(auto-fill, minmax(14rem, 1fr))",
                }}
              >
                {group.items.map((skill) => (
                  <OwnedSkillPill
                    key={skill.id}
                    skill={skill}
                    onEdit={() => setEditingSkill(skill)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {(skillsPage?.pages ?? 0) > 1 && (
        <div className="border-border mt-auto border-t pt-3">
          <Pagination
            page={skillsPage?.page ?? page}
            pages={skillsPage?.pages ?? 1}
            hasNextPage={(skillsPage?.page ?? page) < (skillsPage?.pages ?? 1)}
            hasPrevPage={(skillsPage?.page ?? page) > 1}
            onPageChange={onPageChange}
          />
        </div>
      )}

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
