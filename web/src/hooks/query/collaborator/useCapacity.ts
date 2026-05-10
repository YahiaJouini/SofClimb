import { useQuery } from "@tanstack/react-query"
import { capacityKeys, getCapacityDashboard } from "@/api/collaborator/capacity"

export const useCapacityDashboard = () => {
  return useQuery({
    queryKey: capacityKeys.dashboard(),
    queryFn: getCapacityDashboard,
    staleTime: 30_000, // 30s — capacity doesn't change frequently
  })
}
