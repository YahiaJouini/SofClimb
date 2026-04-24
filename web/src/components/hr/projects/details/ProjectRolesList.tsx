import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProjectRoleCard } from "./ProjectRoleCard"
import type { ProjectDetail, ProjectRole } from "@/types/hr/project"

type Props = {
  project: ProjectDetail
  onAddRole: () => void
  onAssignRole: (role: ProjectRole) => void
  onPublishRole: (role: ProjectRole) => Promise<void>
  onUnpublishRole: (role: ProjectRole) => Promise<void>
  onViewApplications: (role: ProjectRole) => void
  onEditRole: (role: ProjectRole) => void
  onCancelRole: (roleId: number) => void
}

export function ProjectRolesList({
  project,
  onAddRole,
  onAssignRole,
  onPublishRole,
  onUnpublishRole,
  onViewApplications,
  onEditRole,
  onCancelRole,
}: Props) {
  const isArchived = project.status === "ARCHIVED"

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-foreground text-lg font-semibold">
          Staffing Roles
        </h3>
        {!isArchived && (
          <Button
            size="sm"
            onClick={onAddRole}
            className="gap-1 shadow-sm transition-all hover:scale-[1.02] hover:shadow-md active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            Add Role
          </Button>
        )}
      </div>

      {project.roles?.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {project.roles.map((role) => (
            <ProjectRoleCard
              key={role.id}
              role={role}
              onAssign={() => onAssignRole(role)}
              onPublish={() => onPublishRole(role)}
              onUnpublish={() => onUnpublishRole(role)}
              onViewApplications={() => onViewApplications(role)}
              onEdit={() => onEditRole(role)}
              onCancel={() => onCancelRole(role.id)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12 text-center">
          <p className="text-muted-foreground text-sm">
            No staffing roles defined yet.
          </p>
          {!isArchived && (
            <Button
              size="sm"
              className="mt-3 shadow-sm transition-all hover:scale-[1.02] hover:shadow-md active:scale-[0.98]"
              onClick={onAddRole}
            >
              <Plus className="mr-1 h-4 w-4" />
              Add first role
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
