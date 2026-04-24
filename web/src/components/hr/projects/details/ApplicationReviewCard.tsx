import { UserAvatar } from "@/components/global/UserAvatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { ProjectApplication } from "@/types/hr/project"

type ApplicationReviewCardProps = {
  application: ProjectApplication
  onAccept: () => void
  onReject: () => void
  isLoading: boolean
}

export function ApplicationReviewCard({
  application,
  onAccept,
  onReject,
  isLoading,
}: ApplicationReviewCardProps) {
  const collab = application.collaborator
  const isPending = application.status === "PENDING"

  return (
    <div className="flex items-center gap-3 rounded-lg border p-3">
      <div className="h-10 w-10">
        <UserAvatar
          imageUrl={collab.image_url}
          firstName={collab.first_name}
          lastName={collab.last_name}
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-foreground text-sm font-medium">
          {collab.first_name} {collab.last_name}
        </p>
        <p className="text-muted-foreground truncate text-xs">
          {collab.email}
          {collab.current_position_title &&
            ` · ${collab.current_position_title}`}
        </p>
        <p className="text-muted-foreground mt-0.5 text-xs">
          Applied{" "}
          {new Date(application.applied_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </p>
      </div>

      {isPending ? (
        <div className="flex shrink-0 gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={onReject}
            disabled={isLoading}
            className="text-destructive hover:bg-destructive/10"
          >
            Reject
          </Button>
          <Button size="sm" onClick={onAccept} disabled={isLoading}>
            Accept
          </Button>
        </div>
      ) : (
        <Badge
          variant={
            application.status === "ACCEPTED" ? "default" : "destructive"
          }
        >
          {application.status}
        </Badge>
      )}
    </div>
  )
}
