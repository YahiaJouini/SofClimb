import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  archiveProject,
  cancelNeed,
  createNeed,
  createProject,
  directAssign,
  projectKeys,
  projectNeedKeys,
  reviewApplication,
  togglePublish,
  updateNeed,
  updateProject,
} from "@/api/hr/project"
import type { UUID } from "@/types/global"
import type {
  ApplicationReviewPayload,
  DirectAssignPayload,
  ProjectCreate,
  ProjectNeedCreate,
  ProjectNeedUpdate,
  ProjectUpdate,
  PublishTogglePayload,
} from "@/types/hr/project"

// ---------------------------------------------------------------------------
// Project mutations
// ---------------------------------------------------------------------------

export const useCreateProject = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: ProjectCreate) => createProject(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

export const useUpdateProject = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: UUID; payload: ProjectUpdate }) =>
      updateProject(id, payload),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: projectKeys.all })
      qc.invalidateQueries({ queryKey: projectKeys.detail(id) })
    },
  })
}

export const useArchiveProject = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: UUID) => archiveProject(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

// ---------------------------------------------------------------------------
// Need mutations
// ---------------------------------------------------------------------------

export const useCreateNeed = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      projectId,
      payload,
    }: {
      projectId: UUID
      payload: ProjectNeedCreate
    }) => createNeed(projectId, payload),
    onSuccess: (_, { projectId }) => {
      qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) })
    },
  })
}

export const useUpdateNeed = (projectId: UUID) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      needId,
      payload,
    }: {
      needId: number
      payload: ProjectNeedUpdate
    }) => updateNeed(needId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) })
    },
  })
}

export const useCancelNeed = (projectId: UUID) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (needId: number) => cancelNeed(needId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) })
      qc.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

export const useTogglePublish = (projectId: UUID) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      needId,
      payload,
    }: {
      needId: number
      payload: PublishTogglePayload
    }) => togglePublish(needId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) })
    },
  })
}

export const useDirectAssign = (projectId: UUID) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      needId,
      payload,
    }: {
      needId: number
      payload: DirectAssignPayload
    }) => directAssign(needId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) })
      qc.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

// ---------------------------------------------------------------------------
// Application mutations
// ---------------------------------------------------------------------------

export const useReviewApplication = (needId: number, projectId: UUID) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      applicationId,
      payload,
    }: {
      applicationId: number
      payload: ApplicationReviewPayload
    }) => reviewApplication(applicationId, payload),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: projectNeedKeys.applications(needId),
      })
      qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) })
      qc.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}
