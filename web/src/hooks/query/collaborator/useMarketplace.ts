import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  getMarketplaceProject,
  getMarketplaceProjects,
  getTrainingRecommendations,
  marketplaceKeys,
  trainingRecommendationKeys,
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

export const useTrainingRecommendations = (roleId: number) => {
  return useQuery({
    queryKey: trainingRecommendationKeys.byRole(roleId),
    queryFn: () => getTrainingRecommendations(roleId),
    enabled: false,
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}
