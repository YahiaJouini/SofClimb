import { skillsFiltersSchema } from "@/schema/filters"
import { createFileRoute } from "@tanstack/react-router"

import { useNavigate } from "@tanstack/react-router"
import { Award, Layers, Plus, Sparkles, Trash2 } from "lucide-react"
import { useState } from "react"

import { PageHeader } from "@/components/global/PageHeader"

import { CategorizedResourceLayout } from "@/components/global/CategorizedResourceLayout"
import CategorySidebar from "@/components/global/CategorySidebar"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { Button } from "@/components/ui/button"

import { AIGenerateModal } from "@/components/talent-manager/skills/AIGenerateModal"
import { SkillDialog } from "@/components/talent-manager/skills/SkillDialog"
import { SkillsContent } from "@/components/talent-manager/skills/SkillsContent"
import {
  useCreateSkill,
  useDeleteSkill,
  useUpdateSkill,
  useBulkDeleteSkills,
} from "@/hooks/mutations/talent-manager/useSkillMutations"
import type { SkillsFiltersType } from "@/schema/filters"
import type { Category } from "@/types/category"
import type { TMSkill } from "@/types/talent-manager/skill"

export const Route = createFileRoute("/_protected/_talent-manager/talent-manager/skills")({
  staticData: { title: "Master Skills" },
  validateSearch: (search) => skillsFiltersSchema.parse(search),
  component: TMSkillsPage,
})

function TMSkillsPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()

  const [activeCategory, setActiveCategory] = useState<Category | null>(null)
  const [dialogState, setDialogState] = useState<{
    mode: "create" | "edit" | null
    skill?: TMSkill
  }>({ mode: null })
  const [pendingDeleteId, setPendingDeleteId] = useState<TMSkill["id"] | null>(
    null,
  )
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [showAIModal, setShowAIModal] = useState(false)

  const { mutateAsync: createSkill } = useCreateSkill()
  const { mutateAsync: updateSkill } = useUpdateSkill()
  const { mutateAsync: deleteSkill } = useDeleteSkill()
  const { mutateAsync: bulkDelete } = useBulkDeleteSkills()

  const closeDialog = () => setDialogState({ mode: null })

  const updateSearch = (patch: Partial<SkillsFiltersType>) => {
    navigate({ to: ".", search: (prev: any) => ({ ...prev, ...patch }) })
  }

  return (
    <div className="flex w-full flex-col overflow-hidden">
      <PageHeader
        title="Skills Taxonomy"
        description="Manage the master list of technical and soft skills for the platform."
        icon={Award}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              disabled={!search.categoryId || !activeCategory}
              onClick={() => setShowAIModal(true)}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Generate Skills Cluster
            </Button>
            <Button
              disabled={!search.categoryId || !activeCategory}
              onClick={() => setDialogState({ mode: "create" })}
              className="shadow-sm transition-all hover:shadow-md"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Skill
            </Button>
          </div>
        }
      />
      <CategorizedResourceLayout
        sidebar={
          <CategorySidebar
            selectedId={search.categoryId}
            onSelect={(cat) => {
              setActiveCategory(cat)
              updateSearch({ categoryId: cat ? cat.id : null, page: 1 })
            }}
          />
        }
        topbar={
          <span className="text-foreground text-sm font-semibold tracking-tight">
            Skills in Category
          </span>
        }
      >
        {search.categoryId ? (
          <SkillsContent
            params={search}
            onPageChange={(page) => updateSearch({ page })}
            onPageSizeChange={(size) => updateSearch({ size, page: 1 })}
            onSearchChange={(value) => updateSearch({ search: value, page: 1 })}
            onEdit={(skill) => setDialogState({ mode: "edit", skill })}
            onDelete={(id) => setPendingDeleteId(id)}
            onSelectionChange={setSelectedIds}
            bulkActionSlot={
              <Button
                variant="destructive"
                size="sm"
                className="ml-auto gap-2"
                disabled={selectedIds.length === 0}
                onClick={() => setBulkDeleteOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
                Delete selected ({selectedIds.length})
              </Button>
            }
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <div className="bg-muted mb-4 flex h-16 w-16 items-center justify-center rounded-full">
              <Layers className="text-muted-foreground h-8 w-8" />
            </div>
            <h3 className="text-foreground text-lg font-semibold tracking-tight">
              No Category Selected
            </h3>
            <p className="text-muted-foreground mt-1 max-w-70 text-sm">
              Please choose a category from the sidebar to view or manage its
              associated skills.
            </p>
          </div>
        )}
      </CategorizedResourceLayout>

      {dialogState.mode === "create" && activeCategory && (
        <SkillDialog
          key="create-modal"
          mode="create"
          open
          onOpenChange={(open) => !open && closeDialog()}
          activeCategoryId={activeCategory.id}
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
        resourceName="Skill"
        title="Delete skill?"
        description="This will permanently remove the skill from this category. This action cannot be undone."
        confirmText="Delete"
        successMessage="Skill deleted!"
        onConfirm={() => deleteSkill(pendingDeleteId!)}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={(open) => {
          if (!open) setBulkDeleteOpen(false)
        }}
        resourceName="Skills"
        title={`Delete ${selectedIds.length} skill${selectedIds.length === 1 ? "" : "s"}?`}
        description={`This will permanently remove ${selectedIds.length} selected skill${selectedIds.length === 1 ? "" : "s"}. This action cannot be undone.`}
        confirmText="Delete All"
        successMessage="Skills deleted!"
        onConfirm={async () => {
          await bulkDelete(selectedIds)
          setSelectedIds([])
          setBulkDeleteOpen(false)
        }}
      />

      <AIGenerateModal
        open={showAIModal}
        onOpenChange={setShowAIModal}
        categoryId={search.categoryId ?? null}
        categoryName={activeCategory?.name ?? null}
      />
    </div>
  )
}
