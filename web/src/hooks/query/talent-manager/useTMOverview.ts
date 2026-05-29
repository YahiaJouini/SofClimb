import { useQuery } from "@tanstack/react-query"
import { tmOverviewKeys, getTMOverview } from "@/api/talent-manager/overview"

export const useTMOverview = () => {
  return useQuery({
    queryKey: tmOverviewKeys.data(),
    queryFn: getTMOverview,
    staleTime: 60_000,
  })
}
