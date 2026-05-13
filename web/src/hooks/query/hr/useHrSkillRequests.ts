import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { getHRSkillRequests, hrSkillRequestKeys } from "@/api/hr/skill-request"
import type { HrSkillRequestFiltersType } from "@/schema/filters"

export const useHRSkillRequests = (params: HrSkillRequestFiltersType) => {
  return useQuery({
    queryKey: hrSkillRequestKeys.list(params),
    queryFn: () => getHRSkillRequests(params),
    placeholderData: keepPreviousData,
  })
}
