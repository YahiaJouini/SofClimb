import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { getTMSkillRequests, tmSkillRequestKeys } from "@/api/talent-manager/skill-request"
import type { TMSkillRequestFiltersType } from "@/schema/filters"

export const useTMSkillRequests = (params: TMSkillRequestFiltersType) => {
  return useQuery({
    queryKey: tmSkillRequestKeys.list(params),
    queryFn: () => getTMSkillRequests(params),
    placeholderData: keepPreviousData,
  })
}
