import { BaseDialog } from "@/components/global/BaseDialog"
import { UserAvatar } from "@/components/global/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useMarketplaceProject } from "@/hooks/query/collaborator/useMarketplace"
import type { BaseDialogProps } from "@/types/dialog"
import type { UUID } from "@/types/global"
import { Link } from "@tanstack/react-router"
import {
  Briefcase,
  Calendar,
  ExportSquare,
  Profile2User,
  ShieldTick,
} from "iconsax-react"
import { useRef } from "react"
import { RoleSummaryList } from "./RoleSummaryList"

const MATCH_GATE = 80

type Props = {
  projectId: UUID | null
} & BaseDialogProps

export function MarketplaceQuickViewDialog({
  projectId,
  open,
  onOpenChange,
}: Props) {
  const { data: project, isLoading } = useMarketplaceProject(projectId!)

  // 1. Cache the project data to survive the exit animation
  const cachedProject = useRef<typeof project>(null)
  if (project) {
    cachedProject.current = project
  }

  // 2. Fall back to the cache if the active project is suddenly undefined
  const renderProject = project || cachedProject.current

  // 3. Count roles that match the user's profile (>= MATCH_GATE)
  const rolesMatchingProfile =
    renderProject?.roles.filter(
      (role) =>
        role.skills.length > 0 &&
        Math.round((role.match_count / role.skills.length) * 100) >= MATCH_GATE,
    ).length ?? 0

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Project Overview"
      className="sm:max-w-4xl"
      footer={
        !isLoading &&
        renderProject && (
          <>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close Preview
            </Button>
            <Button asChild>
              <Link
                to="/collaborator/projects/detail/$projectId"
                params={{ projectId: renderProject.id }}
                search={{ page: 1, size: 14, search: null }}
                onClick={() => onOpenChange(false)}
              >
                View Roles &amp; Apply{" "}
                <ExportSquare
                  size="16"
                  variant="Bold"
                  color="currentColor"
                  className="ml-2"
                />
              </Link>
            </Button>
          </>
        )
      }
    >
      {isLoading ? (
        <div className="flex flex-col gap-6">
          <Skeleton className="h-8 w-1/3" />
          <div className="flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="h-32 w-full" />
          <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      ) : renderProject ? (
        <div className="flex flex-col gap-8">
          {/* Hero Section */}
          <div className="bg-muted/20 -mx-5 -mt-3 flex flex-col justify-between gap-6 border-b p-6 md:flex-row md:items-center">
            <div className="flex-1 space-y-3">
              <h2 className="text-foreground text-3xl font-bold tracking-tight">
                {renderProject.name}
              </h2>

              <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5">
                  <Calendar size="16" variant="Outline" color="currentColor" />
                  <span>
                    {new Date(renderProject.start_date).toLocaleDateString(
                      undefined,
                      { month: "long", day: "numeric", year: "numeric" },
                    )}
                    {renderProject.end_date
                      ? ` – ${new Date(renderProject.end_date).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}`
                      : " (Ongoing)"}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Profile2User
                    size="16"
                    variant="Outline"
                    color="currentColor"
                  />
                  <span>{renderProject.roles.length} Open Roles</span>
                </div>
                {rolesMatchingProfile > 0 && (
                  <div className="flex items-center gap-1.5">
                    <ShieldTick
                      size="16"
                      variant="Outline"
                      color="currentColor"
                    />
                    <span className="text-primary font-semibold">
                      {rolesMatchingProfile} Role
                      {rolesMatchingProfile !== 1 ? "s" : ""} Match Your Profile
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Project Lead Card */}
            {renderProject.lead && (
              <div className="bg-background flex shrink-0 items-center gap-3 rounded-xl border p-3 px-4 shadow-sm">
                <UserAvatar
                  imageUrl={renderProject.lead.image_url}
                  firstName={renderProject.lead.first_name}
                  lastName={renderProject.lead.last_name}
                  className="border-primary/10 h-10 w-10 border-2"
                />
                <div className="flex flex-col">
                  <span className="text-muted-foreground mb-1 text-[10px] leading-none font-bold tracking-widest uppercase">
                    Lead
                  </span>
                  <span className="text-sm font-semibold">
                    {renderProject.lead.first_name}{" "}
                    {renderProject.lead.last_name}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Content Area */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {/* Left Column: Description */}
            <div className="space-y-6 md:col-span-1">
              <div>
                <h4 className="text-muted-foreground mb-4 flex items-center gap-2 text-xs font-bold tracking-widest uppercase">
                  <Briefcase size="12" variant="Outline" color="currentColor" />{" "}
                  Description
                </h4>
                <p className="text-foreground/80 text-sm leading-relaxed">
                  {renderProject.description ||
                    "No project description provided."}
                </p>
              </div>

              <div className="bg-primary/5 border-primary/10 rounded-lg border p-4">
                <p className="text-primary/70 text-xs leading-relaxed font-medium italic">
                  "Contribute your talent to this mission and help us achieve
                  our goals together."
                </p>
              </div>
            </div>

            {/* Right Column: Role Summary List */}
            <div className="space-y-4 md:col-span-2">
              <div className="flex items-center justify-between">
                <h4 className="text-muted-foreground flex items-center gap-2 text-xs font-bold tracking-widest uppercase">
                  <ShieldTick
                    size="12"
                    variant="Outline"
                    color="currentColor"
                  />{" "}
                  Available Positions
                </h4>
                <Badge variant="secondary" className="font-mono text-[10px]">
                  {renderProject.roles.length} TOTAL
                </Badge>
              </div>

              <RoleSummaryList roles={renderProject.roles} />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 py-12 text-center">
          <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
            <Profile2User
              size="24"
              variant="Outline"
              color="currentColor"
              className="text-muted-foreground"
            />
          </div>
          <p className="text-muted-foreground font-medium">
            Project not found or no longer active.
          </p>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Back to Projects
          </Button>
        </div>
      )}
    </BaseDialog>
  )
}
