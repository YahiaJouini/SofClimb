import { useQuery } from "@tanstack/react-query"
import { getProfileFull, getProfileTiny, profileKeys } from "@/api/profile"

export function useProfileTiny(
  id: string | null | undefined,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: profileKeys.tiny(id!),
    queryFn: () => getProfileTiny(id!),
    enabled: (options?.enabled ?? true) && !!id,
  })
}

export function useProfileFull(
  id: string | null | undefined,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: profileKeys.full(id!),
    queryFn: () => getProfileFull(id!),
    enabled: (options?.enabled ?? true) && !!id,
  })
}
