import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  getMyApplications,
  myApplicationKeys,
} from "@/api/collaborator/project"

export const useMyApplications = (params: {
  page?: number
  size?: number
  search?: string | null
}) => {
  return useQuery({
    queryKey: myApplicationKeys.list(params),
    queryFn: () => getMyApplications(params),
    placeholderData: keepPreviousData
    ,
  })
}
