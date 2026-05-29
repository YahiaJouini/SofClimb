import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { getTMSkills, tmSkillKeys } from "@/api/talent-manager/skill"
import type { SkillsFiltersType } from "@/schema/filters"

export const useTMSkills = (params: SkillsFiltersType) => {
  return useQuery({
    queryKey: tmSkillKeys.list({ ...params }),
    queryFn: () => getTMSkills({ ...params }),
    placeholderData: keepPreviousData,
  })
}
