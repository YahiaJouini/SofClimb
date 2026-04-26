import { useQuery } from "@tanstack/react-query"
import { getCollaboratorProfile, collaboratorKeys } from "@/api/hr/collaborator"

export function useCollaboratorProfile(id: string | null | undefined) {
  return useQuery({
    queryKey: collaboratorKeys.detail(id!),
    queryFn: () => getCollaboratorProfile(id!),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
