import { educationKeys, getEducation } from "@/api/collaborator/education"
import { useQuery } from "@tanstack/react-query"

export const useEducation = () => {
  return useQuery({
    queryKey: educationKeys.list(),
    queryFn: getEducation,
  })
}
