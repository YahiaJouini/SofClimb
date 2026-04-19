import { useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { Plus, Layers } from "lucide-react"

import { Button } from "@/components/ui/button"

import Loader from "@/components/svg/Loader"
import CategorySidebar from "@/components/global/CategorySidebar"
import { CategorizedResourceLayout } from "../CategorizedResourceLayout"
import { SkillDialog } from "./SkillDialog"

import { useCategories } from "@/hooks/query/useCategory"
import {
  useCreateSkill,
  useUpdateSkill,
  useDeleteSkill,
} from "@/hooks/query/hr-admin/useSkills"

import type { Skill } from "@/types/skill"
import type { SystemRole } from "@/types/user"
import type { BaseTableMeta } from "@/types/global"
import { SkillsTable } from "./SkillsTable"
import type { SkillsFiltersType } from "@/schema/filters"
import { toast } from "sonner"

type Props = {
  role: SystemRole
  search: SkillsFiltersType
}

export default function SkillsManagementView({ role, search }: Props) {
  const navigate = useNavigate()

  // 1. Sidebar Data
  const { data: categories, isLoading: catLoading } = useCategories({
    count: true,
  })

  // 2. Local UI State (Now handling both Create and Edit)
  const [isCreating, setIsCreating] = useState(false)
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null)

  // 3. Mutations
  const { mutateAsync: createSkill } = useCreateSkill()
  const { mutateAsync: updateSkill } = useUpdateSkill()
  const { mutateAsync: deleteSkill } = useDeleteSkill()

  const updateSearch = (patch: Partial<SkillsFiltersType>) => {
    navigate({
      to: ".",
      search: (prev) => {
        return {
          ...prev,
          ...patch,
        }
      },
    })
  }

  const tableMeta: BaseTableMeta<Skill> = {
    userRole: role,
    onEdit: setEditingSkill,
  }

  if (catLoading)
    return (
      <div className="h-screen-area flex-center">
        <Loader />
      </div>
    )

  return (
    <CategorizedResourceLayout
      headerTitle="Skills Management"
      sidebar={
        <CategorySidebar
          items={categories ?? []}
          selectedSlug={search.category_slug}
          onSelect={(cat) => updateSearch({ category_slug: cat.slug, page: 1 })}
        />
      }
      headerAction={
        <Button
          disabled={!search.category_slug}
          onClick={() => setIsCreating(true)}
          className="shadow-sm transition-all hover:shadow-md"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Skill
        </Button>
      }
    >
      {search.category_slug ? (
        <SkillsTable
          params={search}
          paginateFn={(page) => updateSearch({ page })}
          tableMeta={tableMeta}
          onDeleteSkill={async (id) => {
            const toastId = toast.loading("Deleting skill...")
            try {
              await deleteSkill(id)
              toast.success("Skill deleted!", { id: toastId })
            } catch (err: any) {
              toast.error(
                err?.response.data.message ?? "Failed to delete skill.",
                {
                  id: toastId,
                },
              )
            }
          }}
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

      {/* Create Modal */}
      {isCreating && (
        <SkillDialog
          key="create-modal"
          mode="create"
          open={isCreating}
          onOpenChange={setIsCreating}
          activeCategoryId={Number(search.category_slug)}
          onCreate={async (data) => {
            await createSkill(data)
            setIsCreating(false)
          }}
        />
      )}

      {/* Edit Modal */}
      {editingSkill && (
        <SkillDialog
          key={`edit-${editingSkill.id}`}
          mode="update"
          open={!!editingSkill}
          onOpenChange={(open) => !open && setEditingSkill(null)}
          defaultValues={editingSkill}
          onUpdate={async (payload) => {
            await updateSkill({ id: editingSkill.id, payload })
            setEditingSkill(null)
          }}
        />
      )}
    </CategorizedResourceLayout>
  )
}
