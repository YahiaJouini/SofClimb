import { useMutation } from "@tanstack/react-query"
import { recommendJobs, explainJobMatch } from "@/api/collaborator/job-recommendation"

/**
 * Stateless mutation — results are not cached in the query store
 * since recommendations are generated on-demand per profile snapshot.
 */
export function useRecommendJobs() {
  return useMutation({ mutationFn: recommendJobs })
}

export function useExplainJobMatch() {
  return useMutation({ mutationFn: explainJobMatch })
}
