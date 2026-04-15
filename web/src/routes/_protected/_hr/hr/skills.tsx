import CategorySidebar from "@/components/global/CategorySidebar"
import { useCategories } from "@/hooks/query/useCategory"
import type { Category } from "@/types/category"
import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"

export const Route = createFileRoute("/_protected/_hr/hr/skills")({
  component: RouteComponent,
})

function RouteComponent() {
  const {
    data: items,
    isLoading,
    isError,
    error,
  } = useCategories({ count: true })
  const [selectedCategoryId, setSelectedCategoryId] = useState<
    Category["id"] | null
  >(null)

  if (isLoading) return <h1>waiting</h1>
  if (isError) return <h1>{error.message}</h1>
  if (!items?.length) return <h1>No Items found</h1>

  const selected = items.find((item) => item.id === selectedCategoryId)

  return (
    <div className="h-content-area flex w-full gap-8 overflow-hidden">
      <div className="h-full w-70 shrink-0">
        <CategorySidebar
          items={items}
          selectedId={selectedCategoryId}
          onSelect={setSelectedCategoryId}
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {selected ? (
          <div>
            <h2 className="text-2xl font-bold">{selected.name}</h2>
          </div>
        ) : (
          <div className="flex-center text-muted-foreground h-full">
            Select a category to view skills
          </div>
        )}
      </div>
    </div>
  )
}
