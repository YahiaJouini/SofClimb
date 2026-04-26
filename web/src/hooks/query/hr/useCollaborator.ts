import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { collaboratorKeys, getCollaborators } from "@/api/hr/collaborator"

export const useCollaborators = (params: {
  q?: string
  page?: number
  size?: number
}) => {
  return useQuery({
    queryKey: collaboratorKeys.list(params),
    queryFn: () => getCollaborators(params),
    placeholderData: keepPreviousData,
  })
}
