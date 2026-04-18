import React, { useState } from "react"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { Plus, Pencil } from "lucide-react"
import { useCategories } from "@/hooks/query/useCategory"
import { useAuthStore } from "@/store/auth"
import CategorySidebar from "@/components/global/CategorySidebar"
import { SkillsList } from "@/components/global/SkillsList"
import { hrAdminSkillsFiltersSchema } from "@/schema/page-filters"
import type { CategoryTree } from "@/types/category"
import type { Skill } from "@/types/skill"
import {
  useCreateSkill,
  useUpdateSkill,
} from "@/hooks/query/hr-admin/useSkills"

const SkillDialog = React.lazy(() =>
  import("@/components/hr-admin/SkillDialog").then((m) => ({
    default: m.SkillDialog,
  })),
)

export const Route = createFileRoute("/_protected/_hr/hr/skills")({
  component: RouteComponent,
  validateSearch: (search) => hrAdminSkillsFiltersSchema.parse(search),
})

function RouteComponent() {
  const { user } = useAuthStore()
  const search = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })

  // Data State
  const { data: categories, isLoading: isSidebarLoading } = useCategories({
    count: true,
  })

  // Transient UI State (Update is handled locally, Create via URL)
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null)

  // Mutations
  const { mutateAsync: createSkill } = useCreateSkill()
  const { mutateAsync: updateSkill } = useUpdateSkill()

  if (!user) return null

  const handleCategorySelect = (cat: CategoryTree) => {
    navigate({
      search: (prev) => ({ ...prev, categoryId: cat.id, page: 1 }),
      replace: true,
    })
  }

  const paginateFn = (page: number) => {
    navigate({
      search: (prev) => ({ ...prev, page }),
      replace: true,
    })
  }

  const toggleCreateModal = (open: boolean) => {
    navigate({
      search: (prev) => ({ ...prev, createSkill: open }),
      replace: true,
    })
  }

  if (isSidebarLoading)
    return (
      <div className="flex-center h-full">
        <h1>Loading...</h1>
      </div>
    )

  return (
    <div className="h-content-area flex w-full overflow-hidden">
      {/* Sidebar (PURE NAVIGATION) */}
      <aside className="bg-card border-border w-72 shrink-0 border-r">
        <div className="h-full overflow-y-auto p-4">
          <CategorySidebar
            items={categories ?? []}
            selectedId={search.categoryId}
            onSelect={handleCategorySelect}
          />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex flex-1 flex-col overflow-hidden p-6">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold">
            {search.categoryId ? "Skills" : "Select a category"}
          </h1>

          <button
            disabled={!search.categoryId}
            onClick={() => toggleCreateModal(true)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Add Skill
          </button>
        </div>

        {/* Content */}
        <div className="bg-card border-border flex-1 overflow-y-auto rounded-xl border shadow-sm">
          {search.categoryId ? (
            <SkillsList
              categoryId={Number(search.categoryId)}
              page={search.page}
              paginateFn={paginateFn}
              showAdminTags
              renderSkillAction={(skill) => {
                const isRestricted =
                  user.system_role === "HR" && skill.created_by_role === "ADMIN"

                return (
                  <div className="flex flex-col items-end gap-1">
                    <button
                      disabled={isRestricted}
                      onClick={() => setEditingSkill(skill)}
                      className="flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-30 disabled:grayscale"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>

                    {isRestricted && (
                      <span className="text-muted-foreground text-[10px] italic">
                        Managed by Admin
                      </span>
                    )}
                  </div>
                )
              }}
            />
          ) : (
            <div className="flex-center text-muted-foreground h-full">
              <p className="text-sm font-medium">
                Select a category from the sidebar
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Dialogs stay unchanged */}
      {search.createSkill && (
        <SkillDialog
          key={`create-${search.categoryId}`}
          mode="create"
          open={true}
          onOpenChange={(open) => !open && toggleCreateModal(false)}
          activeCategoryId={Number(search.categoryId)}
          onCreate={async (data) => {
            await createSkill(data)
          }}
        />
      )}

      {editingSkill && (
        <SkillDialog
          key={`update-${editingSkill.id}`}
          mode="update"
          open={true}
          onOpenChange={(open) => !open && setEditingSkill(null)}
          defaultValues={editingSkill}
          onUpdate={async (payload) => {
            await updateSkill({ id: editingSkill.id, payload })
          }}
        />
      )}
    </div>
  )
}
