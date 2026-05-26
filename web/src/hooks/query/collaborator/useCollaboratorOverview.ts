import { useQuery } from "@tanstack/react-query"
import {
  collaboratorOverviewKeys,
  getCollaboratorOverview,
} from "@/api/collaborator/overview"

export const useCollaboratorOverview = () => {
  return useQuery({
    queryKey: collaboratorOverviewKeys.data(),
    queryFn: getCollaboratorOverview,
    staleTime: 30_000,
  })
}
