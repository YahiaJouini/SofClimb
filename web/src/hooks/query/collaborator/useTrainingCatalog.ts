import { useQuery } from "@tanstack/react-query"
import {
  browseCatalog,
  catalogBrowseKeys,
  getMyEnrollments,
  myEnrollmentKeys,
} from "@/api/collaborator/training-catalog"
import type {
  CatalogBrowseParams,
  MyEnrollmentParams,
} from "@/api/collaborator/training-catalog"

export const useCatalogBrowse = (params: CatalogBrowseParams) =>
  useQuery({
    queryKey: catalogBrowseKeys.list(params),
    queryFn: () => browseCatalog(params),
  })

export const useMyEnrollments = (params: MyEnrollmentParams) =>
  useQuery({
    queryKey: myEnrollmentKeys.list(params),
    queryFn: () => getMyEnrollments(params),
  })
