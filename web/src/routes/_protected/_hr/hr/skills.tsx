import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import CategorySidebar from "@/components/global/CategorySidebar"
import { useCategories } from "@/hooks/query/useCategory"
import type { CategoryTree } from "@/types/category"
import { Layers } from "lucide-react"

export const Route = createFileRoute("/_protected/_hr/hr/skills")({
  component: RouteComponent,
})

const findCategoryInTree = (
  nodes: CategoryTree[],
  id: number,
): CategoryTree | undefined => {
  for (const node of nodes) {
    if (node.id === id) return node
    if (node.subcategories.length > 0) {
      const found = findCategoryInTree(node.subcategories, id)
      if (found) return found
    }
  }
  return undefined
}

function RouteComponent() {
  const {
    data: items,
    isLoading,
    isError,
    error,
  } = useCategories({ count: true })

  const [selectedCategory, setSelectedCategory] = useState<CategoryTree | null>(
    null,
  )

  if (isLoading)
    return (
      <div className="flex-center h-full">
        <h1>Loading library...</h1>
      </div>
    )
  if (isError)
    return (
      <div className="text-destructive p-8">
        <h1>{error.message}</h1>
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
          onSelect={setSelectedCategory}
        />
      </div>

      <div className="bg-card border-border flex-1 overflow-y-auto rounded-xl border shadow-sm">
        {selectedCategory ? (
          <div className="p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-theme text-sm font-semibold tracking-wider uppercase">
                  Category Details
                </p>
                <h2 className="text-3xl font-bold tracking-tight">
                  {selectedCategory.name}
                </h2>
              </div>

              <div className="bg-secondary text-secondary-foreground rounded-lg px-4 py-2">
                <span className="text-2xl font-bold tabular-nums">
                  {selectedCategory.skill_count}
                </span>
                <span className="ml-2 text-sm opacity-70">Total Skills</span>
              </div>
            </div>

            <hr className="border-border my-6" />

            <div className="text-muted-foreground italic">
              Skill list for this category will be loaded here...
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="bg-muted mb-4 flex h-16 w-16 items-center justify-center rounded-full">
              <Layers className="text-muted-foreground h-8 w-8" />
            </div>
            <h3 className="text-lg font-medium">No Category Selected</h3>
            <p className="text-muted-foreground max-w-xs">
              Select a sub-category from the sidebar to view and manage
              associated skills.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
