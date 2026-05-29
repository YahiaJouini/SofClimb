import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { collaboratorKeys, getCollaborators } from "@/api/talent-manager/collaborator"

export const useCollaborators = (params: {
  q?: string
  page?: number
  size?: number
}) => {
  const q = params.q?.trim() ?? ""

  return useQuery({
    queryKey: collaboratorKeys.list({ ...params, q }),
    queryFn: () => getCollaborators({ ...params, q }),
    placeholderData: keepPreviousData,
    enabled: q.length > 0,
  })
}
