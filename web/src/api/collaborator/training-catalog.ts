import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  CatalogBrowseItem,
  EnrollmentSubmitPayload,
  MyEnrollment,
} from "@/types/collaborator/training-catalog"
import type {
  ApiResponse,
  Paginated,
  PaginationParams,
  QueryKeyFactory,
  UUID,
} from "@/types/global"

export const catalogBrowseKeys: QueryKeyFactory = {
  all: ["catalog-browse"] as const,
  list: (params?: unknown) =>
    [...catalogBrowseKeys.all, "list", params] as const,
  detail: (id: UUID) =>
    [...catalogBrowseKeys.all, "detail", id] as const,
}

export const myEnrollmentKeys: QueryKeyFactory = {
  all: ["my-enrollments"] as const,
  list: (params?: unknown) =>
    [...myEnrollmentKeys.all, "list", params] as const,
  detail: (id: UUID) =>
    [...myEnrollmentKeys.all, "detail", id] as const,
}

// ── Browse params ─────────────────────────────────────────

export type CatalogBrowseParams = PaginationParams & {
  search?: string | null
  category_id?: number | null
  skill_id?: number | null
  training_type?: string | null
  open_now?: boolean
}

export type MyEnrollmentParams = PaginationParams & {
  status?: string | null
  search?: string | null
}

// ── Browse catalog ────────────────────────────────────────

export const browseCatalog = async (
  params: CatalogBrowseParams,
): Promise<Paginated<CatalogBrowseItem>> => {
  const { data } = await apiClient.get<
    ApiResponse<Paginated<CatalogBrowseItem>>
  >("/collaborator/training-catalog", { params })
  return extractData(data)
}

// ── Enroll ─────────────────────────────────────────────────

export const enrollInTraining = async (
  catalogId: UUID,
): Promise<MyEnrollment> => {
  const { data } = await apiClient.post<ApiResponse<MyEnrollment>>(
    `/collaborator/training-catalog/${catalogId}/enroll`,
  )
  return extractData(data)
}

// ── Submit completion ──────────────────────────────────────

export const submitCompletion = async ({
  enrollmentId,
  payload,
}: {
  enrollmentId: UUID
  payload: EnrollmentSubmitPayload
}): Promise<MyEnrollment> => {
  const { data } = await apiClient.patch<ApiResponse<MyEnrollment>>(
    `/collaborator/training-catalog/enrollments/${enrollmentId}/submit`,
    payload,
  )
  return extractData(data)
}

// ── My enrollments ─────────────────────────────────────────

export const getMyEnrollments = async (
  params: MyEnrollmentParams,
): Promise<Paginated<MyEnrollment>> => {
  const queryParams = {
    page: params.page,
    size: params.size,
    status: params.status,
    q: params.search ?? undefined,
  }
  const { data } = await apiClient.get<ApiResponse<Paginated<MyEnrollment>>>(
    "/collaborator/training-catalog/enrollments",
    { params: queryParams },
  )
  return extractData(data)
}

// ── Cancel enrollment ──────────────────────────────────────

export const cancelEnrollment = async (
  enrollmentId: UUID,
): Promise<void> => {
  await apiClient.delete(
    `/collaborator/training-catalog/enrollments/${enrollmentId}`,
  )
}
