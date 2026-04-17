import { createFileRoute, useNavigate } from "@tanstack/react-router"
import CategorySidebar from "@/components/global/CategorySidebar"
import { useCategories } from "@/hooks/query/useCategory"
import type { CategoryTree } from "@/types/category"
import { skillsFiltersSchema } from "@/schema/page-filters"
import SkillsDisplay from "@/components/global/SkillsDisplay"

export const Route = createFileRoute("/_protected/_hr/hr/skills")({
  component: RouteComponent,
  validateSearch: (search) => skillsFiltersSchema.parse(search),
})

function RouteComponent() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })

  const { data: items, isLoading } = useCategories({ count: true })

  const categorySelectFn = (cat: CategoryTree) => {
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
          selectedId={search.categoryId}
          onSelect={categorySelectFn}
        />
      </div>

      <div className="bg-card border-border flex-1 overflow-y-auto rounded-xl border shadow-sm">
        {search.categoryId ? (
          <SkillsDisplay params={search} paginateFn={paginateFn} />
        ) : (
          "empty"
        )}
      </div>
    </div>
  )
}
