import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { skillKeys, getSkills, getCollaboratorBrowse } from "@/api/skill"
import type { SkillsFiltersType } from "@/schema/filters"

export const useSkills = (params: SkillsFiltersType) => {
  return useQuery({
    queryKey: skillKeys.list({ ...params }),
    queryFn: () => getSkills({ ...params }),
        placeholderData: keepPreviousData,
  })
}

export const useCollaboratorBrowse = (params: SkillsFiltersType) => {
  return useQuery({
    queryKey: skillKeys.list({ browse: true, ...params }),
    queryFn: () => getCollaboratorBrowse({ ...params }),
  })
}
