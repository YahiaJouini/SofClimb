import { experiencesKeys, getExperiences } from "@/api/collaborator/experiences"
import { useQuery } from "@tanstack/react-query"

export const useExperiences = () => {
  return useQuery({
    queryKey: experiencesKeys.list(),
    queryFn: getExperiences,
  })
}