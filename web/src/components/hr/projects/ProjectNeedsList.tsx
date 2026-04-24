import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProjectNeedCard } from "./ProjectNeedCard"
import type { ProjectDetail, ProjectNeed } from "@/types/hr/project"

type Props = {
  project: ProjectDetail
  onAddNeed: () => void
  onAssignNeed: (need: ProjectNeed) => void
  onPublishNeed: (need: ProjectNeed) => Promise<void>
  onUnpublishNeed: (need: ProjectNeed) => Promise<void>
  onViewApplications: (need: ProjectNeed) => void
  onEditNeed: (need: ProjectNeed) => void
  onCancelNeed: (needId: number) => void
}

export function ProjectNeedsList({
  project,
  onAddNeed,
  onAssignNeed,
  onPublishNeed,
  onUnpublishNeed,
  onViewApplications,
  onEditNeed,
  onCancelNeed,
}: Props) {
  const isArchived = project.status === "ARCHIVED"

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-foreground text-lg font-semibold">
          Staffing Needs
        </h3>
        {!isArchived && (
          <Button
            size="sm"
            onClick={onAddNeed}
            className="gap-1"
          >
            <Plus className="h-4 w-4" />
            Add Need
          </Button>
        )}
      </div>

      {project.needs.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {project.needs.map((need) => (
            <ProjectNeedCard
              key={need.id}
              need={need}
              onAssign={() => onAssignNeed(need)}
              onPublish={() => onPublishNeed(need)}
              onUnpublish={() => onUnpublishNeed(need)}
              onViewApplications={() => onViewApplications(need)}
              onEdit={() => onEditNeed(need)}
              onCancel={() => onCancelNeed(need.id)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12 text-center">
          <p className="text-muted-foreground text-sm">
            No staffing needs defined yet.
          </p>
          {!isArchived && (
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={onAddNeed}
            >
              <Plus className="mr-1 h-4 w-4" />
              Add first need
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
