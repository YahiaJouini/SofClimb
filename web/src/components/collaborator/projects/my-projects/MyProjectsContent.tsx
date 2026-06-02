import { Briefcase, Crown1, FolderOpen, ArchiveBook } from "iconsax-react"
import { PageHeader } from "@/components/global/PageHeader"
import {
  CollaboratorPreviewDialog,
  useCollaboratorPreview,
} from "@/components/global/CollaboratorPreviewDialog"
import Loader from "@/components/svg/Loader"
import { useMyProjects } from "@/hooks/query/collaborator/useMyProjects"

import { SummaryBar } from "./SummaryBar"
import { ProjectCard } from "./ProjectCard"
import { LedProjectCard } from "./LedProjectCard"
import { SectionHeading } from "./shared"

export function MyProjectsContent() {
  const { data, isLoading, isError } = useMyProjects()
  const { previewDialogProps, openPreview } = useCollaboratorPreview()

  if (isLoading) {
    return (
      <div className="min-h-content-area flex-center">
        <Loader />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="min-h-content-area flex flex-col gap-6">
        <PageHeader
          title="My Projects"
          description="Your current projects and leadership roles."
          icon={Briefcase}
        />
        <div className="flex-center border-border rounded-xl border border-dashed py-16">
          <p className="text-muted-foreground text-sm">
            Failed to load your projects. Please try refreshing.
          </p>
        </div>
      </div>
    )
  }

  const hasAssigned = data.assigned_projects.length > 0
  const hasLed = data.led_projects.length > 0
  const hasPastAssigned = data.past_assigned_projects.length > 0
  const hasPastLed = data.past_led_projects.length > 0
  const hasPast = hasPastAssigned || hasPastLed
  const isEmpty = !hasAssigned && !hasLed && !hasPast

  return (
    <div className="min-h-content-area flex flex-col gap-6">
      <PageHeader
        title="My Projects"
        description="Your current projects and leadership roles."
        icon={Briefcase}
      />

      <SummaryBar data={data} />

      {isEmpty ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
          <div className="bg-muted rounded-full p-4">
            <FolderOpen
              size="32"
              variant="Outline"
              color="currentColor"
              className="text-muted-foreground"
            />
          </div>
          <div>
            <p className="text-foreground text-lg font-semibold">
              No active projects
            </p>
            <p className="text-muted-foreground mt-1 max-w-sm text-sm">
              Browse published projects and apply to roles that match your skills
              to get started.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {/* Current Projects */}
          {hasAssigned && (
            <section>
              <SectionHeading
                icon={Briefcase}
                iconColor="text-primary"
                title={`Current Projects (${data.assigned_projects.length})`}
              />
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {data.assigned_projects.map((project) => (
                  <ProjectCard
                    key={project.project_id}
                    project={project}
                    onMemberClick={openPreview}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Projects You Lead */}
          {hasLed && (
            <section>
              <SectionHeading
                icon={Crown1}
                iconColor="text-amber-500"
                title={`Projects You Lead (${data.led_projects.length})`}
              />
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {data.led_projects.map((project) => (
                  <LedProjectCard
                    key={project.project_id}
                    project={project}
                    onMemberClick={openPreview}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Past Projects */}
          {hasPast && (
            <>
              <div className="border-border border-t pt-6">
                <SectionHeading
                  icon={ArchiveBook}
                  iconColor="text-muted-foreground"
                  title="Project History"
                />
              </div>

              {hasPastAssigned && (
                <section>
                  <h4 className="text-muted-foreground mb-3 text-xs font-semibold uppercase tracking-wider">
                    Past Assignments ({data.past_assigned_projects.length})
                  </h4>
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {data.past_assigned_projects.map((project) => (
                      <ProjectCard
                        key={`past-${project.project_id}`}
                        project={project}
                        onMemberClick={openPreview}
                      />
                    ))}
                  </div>
                </section>
              )}

              {hasPastLed && (
                <section>
                  <h4 className="text-muted-foreground mb-3 text-xs font-semibold uppercase tracking-wider">
                    Past Led Projects ({data.past_led_projects.length})
                  </h4>
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {data.past_led_projects.map((project) => (
                      <LedProjectCard
                        key={`past-led-${project.project_id}`}
                        project={project}
                        onMemberClick={openPreview}
                      />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}

      <CollaboratorPreviewDialog {...previewDialogProps} />
    </div>
  )
}
