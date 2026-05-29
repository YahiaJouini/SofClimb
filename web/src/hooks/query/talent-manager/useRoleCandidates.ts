import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  getCandidatesForRole,
  getAiRecommendationsForRole,
  roleCandidateKeys,
} from "@/api/talent-manager/project"

export const useRoleCandidates = (
  roleId: number,
  params: { q?: string; page?: number; size?: number },
  enabled: boolean,
) =>
  useQuery({
    queryKey: roleCandidateKeys.list(roleId, params),
    queryFn: () => getCandidatesForRole(roleId, params),
    placeholderData: keepPreviousData,
    enabled,
  })

export const useAiStaffingRecommendations = (roleId: number) =>
  useQuery({
    queryKey: roleCandidateKeys.aiRecommend(roleId),
    queryFn: () => getAiRecommendationsForRole(roleId),
    enabled: false,
    staleTime: Infinity,
    gcTime: 0,
  })
