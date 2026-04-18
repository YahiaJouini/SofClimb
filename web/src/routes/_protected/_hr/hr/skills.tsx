import { createFileRoute } from "@tanstack/react-router"
import SkillsManagementView from "@/components/hr-admin/skills/SkillsManagementView"
import { skillsFiltersSchema } from "@/schema/filters"

export const Route = createFileRoute("/_protected/_hr/hr/skills")({
  validateSearch: (search) => skillsFiltersSchema.parse(search),
  component: HRSkillsPage,
})

function HRSkillsPage() {
  const search = Route.useSearch()
  return <SkillsManagementView role="HR" search={search} />
}
