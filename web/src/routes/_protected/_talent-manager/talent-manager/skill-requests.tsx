import { hrSkillRequestFiltersSchema } from "@/schema/filters"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { MessageQuestion } from "iconsax-react"

import { PageHeader } from "@/components/global/PageHeader"
import { SkillRequestsContent } from "@/components/talent-manager/skill-requests/SkillRequestsContent"
import { isPlainRecord } from "@/lib/api-error"
import type { TMSkillRequestFiltersType } from "@/schema/filters"

export const Route = createFileRoute("/_protected/_talent-manager/talent-manager/skill-requests")({
  staticData: { title: "Skill requests" },
  validateSearch: (search) => hrSkillRequestFiltersSchema.parse(search),
  component: TMSkillRequestsPage,
})

function mergeTMSkillRequestSearch(
  prev: unknown,
  patch: Partial<TMSkillRequestFiltersType>,
): TMSkillRequestFiltersType {
  const merged: Record<string, unknown> = isPlainRecord(prev)
    ? { ...prev, ...patch }
    : { ...patch }
  const parsed = hrSkillRequestFiltersSchema.safeParse(merged)
  if (parsed.success) return parsed.data
  return hrSkillRequestFiltersSchema.parse(merged)
}

function TMSkillRequestsPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()

  const updateSearch = (patch: Partial<TMSkillRequestFiltersType>) => {
    navigate({
      to: ".",
      search: (prev) => mergeTMSkillRequestSearch(prev, patch),
    })
  }

  return (
    <div className="min-h-content-area flex w-full flex-col overflow-hidden">
      <PageHeader
        title="Skill requests"
        description="Review collaborator-submitted skills: approve into the registry and profile, or decline with an optional reason."
        icon={MessageQuestion}
      />

      <div className="flex min-h-0 flex-1 flex-col px-4 pb-6 lg:px-6">
        <SkillRequestsContent
          params={search}
          onPageChange={(page) => updateSearch({ page })}
          onPageSizeChange={(size) => updateSearch({ size, page: 1 })}
          onStatusChange={(status) => updateSearch({ status, page: 1 })}
        />
      </div>
    </div>
  )
}
