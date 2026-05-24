import { skillsFiltersSchema } from "@/schema/filters"
import { createFileRoute } from "@tanstack/react-router"

import { useNavigate } from "@tanstack/react-router"
import { Award, Layers, Plus, Sparkles } from "lucide-react"
import { useState } from "react"
import { toast } from "react-hot-toast"

import { PageHeader } from "@/components/global/PageHeader"

import { CategorizedResourceLayout } from "@/components/global/CategorizedResourceLayout"
import CategorySidebar from "@/components/global/CategorySidebar"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { Button } from "@/components/ui/button"

import { AIGenerateModal } from "@/components/hr/skills/AIGenerateModal"
import { SkillDialog } from "@/components/hr/skills/SkillDialog"
import { SkillsContent } from "@/components/hr/skills/SkillsContent"
import { StagingTable } from "@/components/hr/skills/StagingTable"
import {
  useAIGenerateSkills,
  useBulkCreateSkills,
} from "@/hooks/mutations/hr/useAIGenerateMutations"
import {
  useCreateSkill,
  useDeleteSkill,
  useUpdateSkill,
} from "@/hooks/mutations/hr/useSkillMutations"
import { generateSlug } from "@/lib/helpers"
import type { SkillsFiltersType } from "@/schema/filters"
import type { Category } from "@/types/category"
import type { HRSkill, StagedSkill } from "@/types/hr/skill"

export const Route = createFileRoute("/_protected/_hr/hr/skills")({
  staticData: { title: "Master Skills" },
  validateSearch: (search) => skillsFiltersSchema.parse(search),
  component: HRSkillsPage,
})

function HRSkillsPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()

  const [activeCategoryId, setActiveCategoryId] = useState<
    Category["id"] | null
  >(null)
  const [dialogState, setDialogState] = useState<{
    mode: "create" | "edit" | null
    skill?: HRSkill
  }>({ mode: null })
  const [pendingDeleteId, setPendingDeleteId] = useState<HRSkill["id"] | null>(
    null,
  )
  const [showAIModal, setShowAIModal] = useState(false)
  const [stagedSkills, setStagedSkills] = useState<StagedSkill[]>([])

  const { mutateAsync: createSkill } = useCreateSkill()
  const { mutateAsync: updateSkill } = useUpdateSkill()
  const { mutateAsync: deleteSkill } = useDeleteSkill()
  const { mutateAsync: aiGenerate, isPending: isGenerating } =
    useAIGenerateSkills()
  const { mutateAsync: bulkCreate, isPending: isImporting } =
    useBulkCreateSkills()

  const closeDialog = () => setDialogState({ mode: null })

  const updateSearch = (patch: Partial<SkillsFiltersType>) => {
    navigate({ to: ".", search: (prev: any) => ({ ...prev, ...patch }) })
  }

  const handleGenerate = async (count: number, description?: string) => {
    try {
      const result = await aiGenerate({
        category_id: search.categoryId!,
        count,
        description: description ?? null,
      })

      if (result.generated.length === 0) {
        toast(
          `All ${result.discarded_count} generated skills already exist in the database.`,
        )
        setShowAIModal(false)
        return
      }

      const staged: StagedSkill[] = result.generated.map((skill) => ({
        id: crypto.randomUUID(),
        name: skill.name,
        slug: generateSlug(skill.name),
        category_id: skill.category_id,
        category_name: skill.category_name,
        justification: skill.justification,
        selected: true,
      }))

      setStagedSkills(staged)
      setShowAIModal(false)

      if (result.discarded_count > 0) {
        toast(`${result.discarded_count} duplicate skill(s) were filtered out.`)
      }
    } catch {
      toast.error("AI generation failed. Please try again.")
    }
  }

  const handleBulkImport = async () => {
    const selected = stagedSkills.filter((s) => s.selected)
    if (selected.length === 0) return

    try {
      const result = await bulkCreate({
        skills: selected.map((s) => ({
          name: s.name,
          slug: s.slug,
          category_id: s.category_id,
        })),
      })

      if (result.created.length > 0) {
        toast.success(
          `${result.created.length} skill(s) imported successfully.`,
        )
      }
      if (result.failed.length > 0) {
        toast.error(
          `${result.failed.length} skill(s) failed: ${result.failed.map((f) => f.name).join(", ")}`,
        )
      }

      setStagedSkills([])
    } catch {
      toast.error("Bulk import failed. Please try again.")
    }
  }

  return (
    <div className="flex w-full flex-col overflow-hidden">
      <PageHeader
        title="Skills Taxonomy"
        description="Manage the master list of technical and soft skills for the platform."
        icon={Award}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setShowAIModal(true)}>
              <Sparkles className="mr-2 h-4 w-4" />
              Generate Skills Cluster
            </Button>
            <Button
              disabled={!search.categoryId || !activeCategoryId}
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
              const newId = cat ? cat.id : null

              setActiveCategoryId(newId)
              updateSearch({ categoryId: newId, page: 1 })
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

      {stagedSkills.length > 0 && (
        <div className="px-4 pb-4">
          <StagingTable
            skills={stagedSkills}
            onChange={setStagedSkills}
            onImport={handleBulkImport}
            onDiscard={() => setStagedSkills([])}
            isImporting={isImporting}
          />
        </div>
      )}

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
        resourceName="Skill"
        title="Delete skill?"
        description="This will permanently remove the skill from this category. This action cannot be undone."
        confirmText="Delete"
        successMessage="Skill deleted!"
        onConfirm={() => deleteSkill(pendingDeleteId!)}
      />

      <AIGenerateModal
        open={showAIModal}
        onOpenChange={setShowAIModal}
        onGenerate={handleGenerate}
        isLoading={isGenerating}
        categoryId={search.categoryId ?? null}
      />
    </div>
  )
}
