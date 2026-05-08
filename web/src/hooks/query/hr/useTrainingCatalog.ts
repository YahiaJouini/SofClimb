import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  getTrainingCatalog,
  getVerifications,
  hrTrainingCatalogKeys,
  hrVerificationKeys,
} from "@/api/hr/training-catalog"
import type { TrainingCatalogParams, VerificationParams } from "@/api/hr/training-catalog"

export const useTrainingCatalog = (params: TrainingCatalogParams) =>
  useQuery({
    queryKey: hrTrainingCatalogKeys.list(params),
    queryFn: () => getTrainingCatalog(params),
            placeholderData: keepPreviousData,
  })

export const usePendingVerifications = (params: VerificationParams) =>
  useQuery({
    queryKey: hrVerificationKeys.list(params),
    queryFn: () => getVerifications(params),
    placeholderData: keepPreviousData,
  })
