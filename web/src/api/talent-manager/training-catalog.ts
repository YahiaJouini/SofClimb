import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  EnrollmentOut,
  EnrollmentReviewPayload,
  TrainingCatalogCreate,
  TrainingCatalogItem,
  TrainingCatalogUpdate,
} from "@/types/talent-manager/training-catalog"
import type {
  ApiResponse,
  Paginated,
  PaginationParams,
  QueryKeyFactory,
  UUID,
} from "@/types/global"

export const hrTrainingCatalogKeys: QueryKeyFactory = {
  all: ["hr-training-catalog"] as const,
  list: (params?: unknown) =>
    [...hrTrainingCatalogKeys.all, "list", params] as const,
  detail: (id: UUID) =>
    [...hrTrainingCatalogKeys.all, "detail", id] as const,
}

export const hrVerificationKeys: QueryKeyFactory = {
  all: ["hr-verifications"] as const,
  list: (params?: unknown) =>
    [...hrVerificationKeys.all, "list", params] as const,
  detail: (id: UUID) =>
    [...hrVerificationKeys.all, "detail", id] as const,
}

// ── Catalog params ────────────────────────────────────────

export type TrainingCatalogParams = PaginationParams & {
  search?: string | null
  category_id?: number | null
  training_type?: string | null
}

export type VerificationParams = PaginationParams & {
  status?: string | null
  search?: string | null
}

// ── Catalog CRUD ──────────────────────────────────────────

export const getTrainingCatalog = async (
  params: TrainingCatalogParams,
): Promise<Paginated<TrainingCatalogItem>> => {
  const { data } = await apiClient.get<
    ApiResponse<Paginated<TrainingCatalogItem>>
  >("/talent-manager/training-catalog", { params })
  return extractData(data)
}

export const createTrainingCatalog = async (
  payload: TrainingCatalogCreate,
): Promise<TrainingCatalogItem> => {
  const { data } = await apiClient.post<ApiResponse<TrainingCatalogItem>>(
    "/talent-manager/training-catalog",
    payload,
  )
  return extractData(data)
}

export const updateTrainingCatalog = async (
  id: UUID,
  payload: TrainingCatalogUpdate,
): Promise<TrainingCatalogItem> => {
  const { data } = await apiClient.patch<ApiResponse<TrainingCatalogItem>>(
    `/talent-manager/training-catalog/${id}`,
    payload,
  )
  return extractData(data)
}

export const deleteTrainingCatalog = async (id: UUID): Promise<void> => {
  await apiClient.delete(`/talent-manager/training-catalog/${id}`)
}

// ── Verification ──────────────────────────────────────────

export const getVerifications = async (
  params: VerificationParams,
): Promise<Paginated<EnrollmentOut>> => {
  const { data } = await apiClient.get<ApiResponse<Paginated<EnrollmentOut>>>(
    "/talent-manager/training-catalog/verifications",
    { params },
  )
  return extractData(data)
}

export const reviewEnrollment = async (
  enrollmentId: UUID,
  payload: EnrollmentReviewPayload,
): Promise<EnrollmentOut> => {
  const { data } = await apiClient.patch<ApiResponse<EnrollmentOut>>(
    `/talent-manager/training-catalog/verifications/${enrollmentId}`,
    payload,
  )
  return extractData(data)
}

// ── Enrollments for a catalog item ──────────────────────────

export const tmEnrollmentKeys = {
  all: ["hr-enrollments"] as const,
  list: (catalogId: UUID, params?: unknown) =>
    [...tmEnrollmentKeys.all, catalogId, "list", params] as const,
}

export const getTrainingEnrollments = async (
  catalogId: UUID,
  params: PaginationParams,
): Promise<Paginated<EnrollmentOut>> => {
  const { data } = await apiClient.get<ApiResponse<Paginated<EnrollmentOut>>>(
    `/talent-manager/training-catalog/${catalogId}/enrollments`,
    { params },
  )
  return extractData(data)
}
