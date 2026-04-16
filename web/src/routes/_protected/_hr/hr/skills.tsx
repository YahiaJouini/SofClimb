import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import CategorySidebar from "@/components/global/CategorySidebar"
import { useCategories, useCategorySkills } from "@/hooks/query/useCategory"
import type { CategoryTree } from "@/types/category"

export const Route = createFileRoute("/_protected/_hr/hr/skills")({
  component: RouteComponent,
})

function RouteComponent() {
  const [page, setPage] = useState(1)

  const { data: items, isLoading } = useCategories({ count: true })

  const [selectedCategory, setSelectedCategory] = useState<CategoryTree | null>(
    null,
  )

  const { data: paginatedSkills, isLoading: isSkillsLoading } =
    useCategorySkills({
      categoryId: selectedCategory?.id ?? null,
      page,
      size: 10,
    })

  const skills = paginatedSkills?.items ?? []
  const totalPages = paginatedSkills?.pages ?? 0

  const handleCategorySelect = (cat: CategoryTree) => {
    setSelectedCategory(cat)
    setPage(1)
  }

  if (isLoading)
    return (
      <div className="flex-center h-full">
        <h1>Loading library...</h1>
      </div>
    )

  if (!items?.length)
    return (
      <div className="flex-center h-full">
        <h1>No Categories found</h1>
      </div>
    )

  return (
    <div className="h-content-area flex w-full gap-8 overflow-hidden p-6">
      <div className="h-full w-72 shrink-0">
        <CategorySidebar
          items={items}
          selectedId={selectedCategory?.id ?? null}
          onSelect={handleCategorySelect}
        />
      </div>

      <div className="bg-card border-border flex-1 overflow-y-auto rounded-xl border shadow-sm">
        {selectedCategory ? (
          <div className="p-8">
            <div className="space-y-4">
              {isSkillsLoading ? (
                <p>Loading skills...</p>
              ) : (
                skills.map((skill) => (
                  <div key={skill.id} className="rounded border p-3">
                    {skill.name}
                  </div>
                ))
              )}
            </div>

            {totalPages > 1 && (
              <div className="mt-6 flex gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  Prev
                </button>
                <span>
                  {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        ) : (
          "empty"
        )}
      </div>
    </div>
  )
}
