import { createFileRoute } from "@tanstack/react-router"
import SkillsManagementView from "@/components/hr-admin/skills/SkillsManagementView"
import { skillsFiltersSchema } from "@/schema/filters"

export const Route = createFileRoute("/_protected/_admin/admin/skills")({
  validateSearch: (search) => skillsFiltersSchema.parse(search),
  component: AdminSkillsPage,
})

function AdminSkillsPage() {
  const search = Route.useSearch()
  return <SkillsManagementView search={search} />
}
