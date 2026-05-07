import { useMemo, useState } from "react"
import { ArchiveMinus, InfoCircle, Trash } from "iconsax-react"
import { toast } from "react-hot-toast"

import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { DataTable } from "@/components/ui/data-table"
import { SearchInput } from "@/components/global/SearchInput"
import {
  useMySkills,
  useRemoveSkills,
  useUpdateProficiency,
} from "@/hooks/query/collaborator/useCollaboratorSkills"
import type { CollaboratorSkill } from "@/types/collaborator/collaborator-skill"
import { ProficiencyDrawer } from "./ProficiencyDrawer"
import { getMySkillsColumns } from "./my-skills-columns"
import { Button } from "@/components/ui/button"
import { useCollaboratorSkillsStore } from "@/store/useCollaboratorSkillsStore"

type Props = {
  categoryId?: number | null
  page: number
  size: number
  search: string | null
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSearchChange: (search: string | null) => void
}

export function MySkillsTab({
  categoryId,
  page,
  size,
  search,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
}: Props) {
  const { data: skillsPage, isLoading, isError } = useMySkills({
    page,
    size,
    category_id: categoryId,
    search,
  })

  const skills = skillsPage?.items ?? []

  const [editingSkill, setEditingSkill] = useState<CollaboratorSkill | null>(null)
  const [deletingSkillId, setDeletingSkillId] = useState<number | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)

  const selectedSkillsObj = useCollaboratorSkillsStore((s) => s.selectedSkills)
  const clearSkills = useCollaboratorSkillsStore((s) => s.clear)
  const selectedCount = Object.keys(selectedSkillsObj).length

  const { mutateAsync: updateProficiency, isPending: isUpdating } = useUpdateProficiency()
  const { mutateAsync: removeSkills, isPending: isRemoving } = useRemoveSkills()

  const columns = useMemo(
    () => getMySkillsColumns(setEditingSkill, setDeletingSkillId),
    [],
  )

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

  const handleDelete = async () => {
    if (deletingSkillId === null) return
    try {
      await removeSkills({ skill_ids: [deletingSkillId] })
      setDeletingSkillId(null)
    } catch (error) {
      // Error handled by mutation
    }
  }

  const handleBulkRemove = async () => {
    const ids = Object.values(selectedSkillsObj).map((s) => s.id)
    if (ids.length === 0) return
    try {
      await removeSkills({ skill_ids: ids })
      clearSkills()
      setBulkDeleteOpen(false)
    } catch (error) {
      // Error handled by mutation
    }
  }

  const deletingSkill = useMemo(
    () => skills.find((s) => s.id === deletingSkillId),
    [skills, deletingSkillId],
  )

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-hidden">
        {isError ? (
          <div className="text-destructive flex h-full flex-col items-center justify-center gap-2">
            <InfoCircle size="24" variant="Bulk" color="currentColor" />
            <span className="text-sm font-medium">Failed to load your skills.</span>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={skills}
            total={skillsPage?.total ?? 0}
            page={skillsPage?.page ?? page}
            pageSize={skillsPage?.size ?? size}
            pages={skillsPage?.pages ?? 0}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            enableRowSelection={true}
            isLoading={isLoading}
            toolbarSlot={
              <>
                <SearchInput
                  value={search}
                  onSearchChange={onSearchChange}
                  placeholder="Search your skills..."
                />

                {/* Inline Bulk Actions */}
                {selectedCount > 0 && (
                  <div className="flex items-center gap-1.5 bg-card border border-border shadow-sm rounded-lg px-1.5 py-1.5 animate-in fade-in slide-in-from-left-2 duration-200">
                    <span className="text-xs font-medium text-foreground px-2">
                      {selectedCount} selected
                    </span>
                    <div className="w-px h-4 bg-border mx-1" />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => clearSkills()}
                      disabled={isRemoving}
                      className="h-7 px-2.5 text-xs"
                    >
                      Clear
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setBulkDeleteOpen(true)}
                      disabled={isRemoving}
                      className="h-7 px-3 text-xs gap-1.5"
                    >
                      <Trash size="14" variant="Outline" color="currentColor" />
                      Remove
                    </Button>
                  </div>
                )}
              </>
            }
            emptyState={
              <div className="flex h-full flex-col items-center justify-center gap-3">
                <div className="bg-secondary/60 flex h-16 w-16 items-center justify-center rounded-2xl border border-border shadow-sm text-muted-foreground/60">
                  <ArchiveMinus size="32" variant="Bulk" color="currentColor" />
                </div>
                <div className="text-center">
                  <p className="text-foreground text-base font-semibold">No skills found</p>
                  <p className="text-muted-foreground mt-1 max-w-sm text-sm">
                    {categoryId
                      ? "You haven't added any skills in this category yet."
                      : "Head to the \"Browse Library\" tab to start building your skill profile."}
                  </p>
                </div>
              </div>
            }
          />
        )}
      </div>

      <ConfirmDialog
        open={deletingSkillId !== null}
        onOpenChange={(open) => !open && setDeletingSkillId(null)}
        resourceName={deletingSkill?.name || "Skill"}
        title={`Remove "${deletingSkill?.name}"?`}
        description="This will permanently delete this skill and its proficiency from your profile."
        confirmText="Remove Skill"
        successMessage="Skill removed successfully"
        onConfirm={handleDelete}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        resourceName={`${selectedCount} skills`}
        title="Remove selected skills?"
        description="This will permanently delete the selected skills and their proficiencies from your profile."
        confirmText="Remove Skills"
        successMessage="Skills removed successfully"
        onConfirm={handleBulkRemove}
      />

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
    </div>
  )
}