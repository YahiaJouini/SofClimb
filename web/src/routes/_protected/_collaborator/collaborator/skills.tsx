import { createFileRoute } from "@tanstack/react-router"
import CollaboratorSkillsView from "@/components/collaborator/skills/CollaboratorSkillsView"
import { skillsFiltersSchema } from "@/schema/filters"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/skills",
)({
  validateSearch: (search) => skillsFiltersSchema.parse(search),
  component: CollaboratorSkillsPage,
})

function CollaboratorSkillsPage() {
  const search = Route.useSearch()
  return <CollaboratorSkillsView search={search} />
}
