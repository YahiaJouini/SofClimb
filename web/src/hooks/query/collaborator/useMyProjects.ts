import { useQuery } from "@tanstack/react-query"
import { getMyProjects, myProjectsKeys } from "@/api/collaborator/my-projects"

export const useMyProjects = () => {
  return useQuery({
    queryKey: myProjectsKeys.data(),
    queryFn: getMyProjects,
    staleTime: 30_000,
  })
}
