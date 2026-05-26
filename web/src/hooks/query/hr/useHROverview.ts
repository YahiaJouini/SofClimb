import { useQuery } from "@tanstack/react-query"
import { hrOverviewKeys, getHROverview } from "@/api/hr/overview"

export const useHROverview = () => {
  return useQuery({
    queryKey: hrOverviewKeys.data(),
    queryFn: getHROverview,
    staleTime: 60_000,
  })
}
