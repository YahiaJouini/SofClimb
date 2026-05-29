import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { talentPoolKeys, getTalentPool } from "@/api/talent-manager/collaborator"
import type { TalentPoolListParams } from "@/types/talent-manager/talent-pool"

export const useTalentPool = (params: TalentPoolListParams) =>
  useQuery({
    queryKey: talentPoolKeys.list(params),
    queryFn: () => getTalentPool(params),
    placeholderData: keepPreviousData,
  })
