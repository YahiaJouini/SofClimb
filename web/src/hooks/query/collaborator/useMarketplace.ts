import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  getMarketplaceProject,
  getMarketplaceProjects,
  marketplaceKeys,
} from "@/api/collaborator/project"
import type { UUID } from "@/types/global"

export const useMarketplaceProjects = (params: {
  page?: number
  size?: number
  search?: string | null
}) => {
  return useQuery({
    queryKey: marketplaceKeys.list(params),
    queryFn: () => getMarketplaceProjects(params),
            placeholderData: keepPreviousData,
  })
}

export const useMarketplaceProject = (
  id: UUID,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: marketplaceKeys.detail(id),
    queryFn: () => getMarketplaceProject(id),
    enabled: (options?.enabled ?? true) && !!id,
  })
}
