import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { talentPoolKeys, getTalentPool } from "@/api/hr/collaborator"
import type { TalentPoolListParams } from "@/types/hr/talent-pool"

export const useTalentPool = (params: TalentPoolListParams) =>
  useQuery({
    queryKey: talentPoolKeys.list(params),
    queryFn: () => getTalentPool(params),
    placeholderData: keepPreviousData,
  })
