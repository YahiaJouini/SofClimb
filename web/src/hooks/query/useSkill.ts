import { useQuery } from "@tanstack/react-query"
import { skillKeys, getSkills, getCollaboratorBrowse } from "@/api/skill"
import type { PaginationParams } from "@/types/global"

type SkillProps = {
  category_slug?: string | null
} & PaginationParams

export const useSkills = ({
  category_slug,
  page = 1,
  size = 10,
}: SkillProps) => {
  return useQuery({
    queryKey: skillKeys.list({ category_slug, page, size }),
    queryFn: () => getSkills({ category_slug, page, size }),
  })
}

export const useCollaboratorBrowse = ({
  category_slug,
  page = 1,
  size = 10,
}: SkillProps) => {
  return useQuery({
    queryKey: skillKeys.list({ browse: true, category_slug, page, size }),
    queryFn: () => getCollaboratorBrowse({ category_slug, page, size }),
  })
}
