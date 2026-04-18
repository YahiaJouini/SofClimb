import { useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { Plus } from "lucide-react"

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
    onDelete: async (id) => confirm("Delete skill?") && (await deleteSkill(id)),
  }

  if (catLoading) return <Loader />

  return (
    <CategorizedResourceLayout
      headerTitle={
        search.categoryId ? "Skills Management" : "Select a category"
      }
      sidebar={
        <CategorySidebar
          items={categories ?? []}
          selectedId={search.categoryId}
          onSelect={(cat) => updateSearch({ categoryId: cat.id, page: 1 })}
        />
      }
      headerAction={
        <button
          disabled={!search.categoryId}
          onClick={() => setIsCreating(true)}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          <Plus className="mr-2 inline h-4 w-4" />
          Add Skill
        </button>
      }
    >
      {search.categoryId ? (
        <SkillsTable
          params={search}
          paginateFn={(page) => updateSearch({ page })}
          tableMeta={tableMeta}
        />
      ) : (
        <div className="flex-center text-muted-foreground h-full">
          Select a category to view skills
        </div>
      )}

      {/* Create Modal */}
      {isCreating && (
        <SkillDialog
          key="create-modal"
          mode="create"
          open={isCreating}
          onOpenChange={setIsCreating}
          activeCategoryId={Number(search.categoryId)}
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
