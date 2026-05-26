import { useQuery } from "@tanstack/react-query"
import { adminOverviewKeys, getAdminOverview } from "@/api/admin/overview"

export const useAdminOverview = () => {
  return useQuery({
    queryKey: adminOverviewKeys.data(),
    queryFn: getAdminOverview,
    staleTime: 60_000,
  })
}
