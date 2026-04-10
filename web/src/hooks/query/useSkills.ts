import { getSkills, skillsKeys } from "@/api/skills"
import { useQuery } from "@tanstack/react-query"

export const useSkills = () => {
  return useQuery({
    queryKey: skillsKeys.list(),
    queryFn: getSkills,
  })
}
