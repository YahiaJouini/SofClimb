import { useQuery } from "@tanstack/react-query"
import { getProjectRoster, rosterKeys } from "@/api/talent-manager/project"
import type { UUID } from "@/types/global"

export const useProjectRoster = (projectId: UUID) => {
  return useQuery({
    queryKey: rosterKeys.detail(projectId),
    queryFn: () => getProjectRoster(projectId),
    enabled: !!projectId,
  })
}
