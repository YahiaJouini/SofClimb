import { createFileRoute } from "@tanstack/react-router"
import SkillsView from "@/components/collaborator/skills/SkillsView"
import { collaboratorSkillsFiltersSchema } from "@/schema/filters"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/skills",
)({
  validateSearch: (search) => collaboratorSkillsFiltersSchema.parse(search),
  component: CollaboratorSkillsPage,
})

function CollaboratorSkillsPage() {
  const search = Route.useSearch()
  return <SkillsView search={search} />
}
