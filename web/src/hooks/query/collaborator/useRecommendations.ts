import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  recommendationKeys,
  getSkillRecommendations,
} from "@/api/collaborator/recommendation"

/**
 * Fetches AI skill recommendations with aggressive caching.
 *
 * `staleTime: Infinity` ensures the LLM is only called once per session.
 * Manual invalidation via `useInvalidateRecommendations` triggers a re-fetch
 * when the user clicks "Refresh" or adds a recommended skill.
 */
export const useSkillRecommendations = () => {
  return useQuery({
    queryKey: recommendationKeys.list(),
    queryFn: getSkillRecommendations,
    staleTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    retry: 1,
  })
}

/**
 * Returns a function that invalidates the recommendations cache,
 * triggering a fresh LLM call on the next render.
 */
export const useInvalidateRecommendations = () => {
  const queryClient = useQueryClient()
  return () =>
    queryClient.invalidateQueries({
      queryKey: recommendationKeys.all,
    })
}
