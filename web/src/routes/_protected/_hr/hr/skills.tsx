import { useCategories } from "@/hooks/query/useCategory"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_protected/_hr/hr/skills")({
  component: RouteComponent,
})

function RouteComponent() {
  const { data: items, isLoading, isError, error } = useCategories()
  if (isLoading) return <h1>waiting</h1>
  if (isError) return <h1>{error.message}</h1>
  if (!items || items.length === 0) return <h1>No Items found</h1>

  return (
    <div>
      {items.map((item) => (
        <div>{item.name}</div>
      ))}
    </div>
  )
}
