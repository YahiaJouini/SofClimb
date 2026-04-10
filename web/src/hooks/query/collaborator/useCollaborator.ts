import { collaboratorKeys, getCollaboratorMe } from "@/api/collaborator/profile"
import { useQuery } from "@tanstack/react-query"

export const useCollaborator = () => {
  return useQuery({
    queryKey: collaboratorKeys.detail("me"),
    queryFn: getCollaboratorMe,
  })
}
