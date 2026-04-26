import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { getHRSkills, hrSkillKeys } from "@/api/hr/skill"
import type { SkillsFiltersType } from "@/schema/filters"

export const useHRSkills = (params: SkillsFiltersType) => {
  return useQuery({
    queryKey: hrSkillKeys.list({ ...params }),
    queryFn: () => getHRSkills({ ...params }),
    placeholderData: keepPreviousData,
  })
}
