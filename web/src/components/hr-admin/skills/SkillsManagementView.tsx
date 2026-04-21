import { useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { Plus, Layers } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import CategorySidebar from "@/components/global/CategorySidebar"
import { CategorizedResourceLayout } from "@/components/global/CategorizedResourceLayout"
import { SkillsContent } from "./SkillsContent"
import { SkillDialog } from "./SkillDialog"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"

import { useCreateSkill, useUpdateSkill, useDeleteSkill } from "@/hooks/query/hr-admin/useSkills"
import type { SkillsFiltersType } from "@/schema/filters"
import type { Skill } from "@/types/skill"
import type { Category } from "@/types/category"

type Props = { search: SkillsFiltersType }

export default function SkillsManagementView({ search }: Props) {
  const navigate = useNavigate()

  const [activeCategoryId, setActiveCategoryId] = useState<Category["id"] | null>(null)
  const [dialogState, setDialogState] = useState<{ mode: "create" | "edit" | null; skill?: Skill }>({ mode: null })
  const [pendingDeleteId, setPendingDeleteId] = useState<Skill["id"] | null>(null)

  const { mutateAsync: createSkill } = useCreateSkill()
  const { mutateAsync: updateSkill } = useUpdateSkill()
  const { mutateAsync: deleteSkill } = useDeleteSkill()

  const closeDialog = () => setDialogState({ mode: null })

  const updateSearch = (patch: Partial<SkillsFiltersType>) => {
    navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }) })
  }

  return (
    <>
      <CategorizedResourceLayout
        sidebar={
          <CategorySidebar
            selectedSlug={search.category_slug}
            onSelect={(cat) => {
              setActiveCategoryId(cat.id)
              updateSearch({ category_slug: cat.slug, page: 1 })
            }}
          />
        }
        topbar={
          <>
            <span className="flex-1 text-sm font-semibold tracking-tight text-foreground">
              Skills Management
            </span>
            <Button
              disabled={!search.category_slug || !activeCategoryId}
              onClick={() => setDialogState({ mode: "create" })} 
              className="shadow-sm transition-all hover:shadow-md"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Skill
            </Button>
          </>
        }
      >
        {search.category_slug ? (
          <SkillsContent
            params={search}
            onPageChange={(page) => updateSearch({ page })}
            onEdit={(skill) => setDialogState({ mode: "edit", skill })}
            onDelete={(id) => setPendingDeleteId(id)}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Layers className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              No Category Selected
            </h3>
            <p className="mt-1 max-w-70 text-sm text-muted-foreground">
              Please choose a category from the sidebar to view or manage its associated skills.
            </p>
          </div>
        )}
      </CategorizedResourceLayout>

      {dialogState.mode === "create" && activeCategoryId && (
        <SkillDialog
          key="create-modal"
          mode="create"
          open
          onOpenChange={(open) => !open && closeDialog()}
          activeCategoryId={activeCategoryId}
          onCreate={async (payload) => {
            await createSkill(payload)
            closeDialog()
          }}
        />
      )}

      {dialogState.mode === "edit" && dialogState.skill && (
        <SkillDialog
          key={`edit-${dialogState.skill.id}`}
          mode="update"
          open
          onOpenChange={(open) => !open && closeDialog()}
          defaultValues={dialogState.skill}
          onUpdate={async (payload) => {
            await updateSkill({ id: dialogState.skill!.id, payload })
            closeDialog()
          }}
        />
      )}

      <ConfirmDialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => !open && setPendingDeleteId(null)}
        title="Delete skill?"
        description="This will permanently remove the skill from this category. This action cannot be undone."
        confirmText="Delete"
        onConfirm={async () => {
          if (!pendingDeleteId) return
          const toastId = toast.loading("Deleting skill...")
          try {
            await deleteSkill(pendingDeleteId)
            toast.success("Skill deleted!", { id: toastId })
            setPendingDeleteId(null)
          } catch (err: any) {
            toast.error(err?.response?.data?.message ?? "Failed to delete skill.", { id: toastId })
          }
        }}
      />
    </>
  )
}