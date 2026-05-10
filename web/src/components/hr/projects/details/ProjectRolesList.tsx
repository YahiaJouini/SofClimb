import { Plus, Briefcase } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProjectRoleCard } from "./ProjectRoleCard"
import type { ProjectDetail, ProjectRole } from "@/types/project"
import type { CollaboratorTiny } from "@/types/collaborator"

type Props = {
  project: ProjectDetail
  onAddRole: () => void
  onAssignRole: (role: ProjectRole) => void
  onUnassignRole: (roleId: number, collaborator: CollaboratorTiny) => void
  onPublishRole: (role: ProjectRole) => Promise<void>
  onUnpublishRole: (role: ProjectRole) => Promise<void>
  onViewApplications: (role: ProjectRole) => void
  onEditRole: (role: ProjectRole) => void
  onCancelRole: (roleId: number) => void
  onViewProfile: (collaboratorId: string) => void
}

export function ProjectRolesList({
  project,
  onAddRole,
  onAssignRole,
  onUnassignRole,
  onPublishRole,
  onUnpublishRole,
  onViewApplications,
  onEditRole,
  onCancelRole,
  onViewProfile,
}: Props) {
  const isArchived = project.status === "ARCHIVED"

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-3">
            <div className="bg-primary/10 border-primary/20 flex h-8 w-8 items-center justify-center rounded-lg border">
              <Briefcase className="text-primary h-4 w-4" />
            </div>
            <h2 className="text-foreground text-2xl font-bold">
              Staffing Roles
            </h2>
          </div>
          <p className="text-muted-foreground ml-11 text-sm">
            {project.roles_count} role{project.roles_count !== 1 ? "s" : ""}{" "}
            defined
          </p>
        </div>

        {!isArchived && (
          <Button
            onClick={onAddRole}
            className="gap-2 shadow-sm hover:shadow-md"
          >
            <Plus className="h-4 w-4" />
            Add Role
          </Button>
        )}
      </div>

      {/* Roles Grid or Empty State */}
      {project.roles && project.roles.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {project.roles.map((role) => (
            <ProjectRoleCard
              key={role.id}
              role={role}
              onAssign={() => onAssignRole(role)}
              onUnassign={(collab) => onUnassignRole(role.id, collab)}
              onPublish={() => onPublishRole(role)}
              onUnpublish={() => onUnpublishRole(role)}
              onViewApplications={() => onViewApplications(role)}
              onEdit={() => onEditRole(role)}
              onCancel={() => onCancelRole(role.id)}
              onViewProfile={onViewProfile}
            />
          ))}
        </div>
      ) : (
        <div className="border-border bg-muted/20 rounded-2xl border-2 border-dashed px-6 py-16 text-center">
          <div className="bg-muted mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full">
            <Briefcase className="text-muted-foreground h-6 w-6" />
          </div>
          <h3 className="text-foreground mb-1 text-lg font-semibold">
            No staffing roles yet
          </h3>
          <p className="text-muted-foreground mx-auto mb-6 max-w-sm text-sm">
            Create your first role to start recruiting or assigning team members
            to this project.
          </p>
          {!isArchived && (
            <Button onClick={onAddRole} className="gap-2">
              <Plus className="h-4 w-4" />
              Create First Role
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
