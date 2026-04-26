import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  archiveProject,
  cancelRole,
  createRole,
  createProject,
  directAssign,
  projectKeys,
  projectRoleKeys,
  applicationKeys,
  reviewApplication,
  togglePublish,
  updateRole,
  updateProject,
} from "@/api/hr/project"

// Wait, I should just replace the `useReviewApplication` hook and add `applicationKeys` to the import.
import type { UUID } from "@/types/global"
import type {
  ApplicationReviewPayload,
  DirectAssignPayload,
  ProjectCreate,
  ProjectRoleCreate,
  ProjectRoleUpdate,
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
// Role mutations
// ---------------------------------------------------------------------------

export const useCreateRole = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      projectId,
      payload,
    }: {
      projectId: UUID
      payload: ProjectRoleCreate
    }) => createRole(projectId, payload),
    onSuccess: (_, { projectId }) => {
      qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) })
    },
  })
}

export const useUpdateRole = (projectId: UUID) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      roleId,
      payload,
    }: {
      roleId: number
      payload: ProjectRoleUpdate
    }) => updateRole(roleId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) })
    },
  })
}

export const useCancelRole = (projectId: UUID) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (roleId: number) => cancelRole(roleId),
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
      roleId,
      payload,
    }: {
      roleId: number
      payload: PublishTogglePayload
    }) => togglePublish(roleId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) })
    },
  })
}

export const useDirectAssign = (projectId: UUID) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      roleId,
      payload,
    }: {
      roleId: number
      payload: DirectAssignPayload
    }) => directAssign(roleId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) })
      qc.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

// ---------------------------------------------------------------------------
// Application mutations
// ---------------------------------------------------------------------------

export const useReviewApplication = (roleId: number, projectId: UUID) => {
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
        queryKey: projectRoleKeys.applications(roleId),
      })
      qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) })
      qc.invalidateQueries({ queryKey: projectKeys.all })
      qc.invalidateQueries({ queryKey: applicationKeys.all })
    },
  })
}
