import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useMarketplaceProject } from "@/hooks/query/collaborator/useMarketplace"
import { useApplyToRole } from "@/hooks/mutations/collaborator/useApplicationMutations"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Users, ExternalLink } from "lucide-react"
import { Link } from "@tanstack/react-router"
import type { UUID } from "@/types/global"
import { MarketplaceRoleCard } from "./MarketplaceRoleCard"
import { UserAvatar } from "@/components/global/UserAvatar"
import { toast } from "react-hot-toast"

type Props = {
  projectId: UUID | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function MarketplaceQuickView({ projectId, open, onOpenChange }: Props) {
  const { data: project, isLoading } = useMarketplaceProject(projectId!)
  const { mutateAsync: applyToRole } = useApplyToRole(projectId!)

  const handleApply = async (roleId: number) => {
    const toastId = toast.loading("Submitting application...")
    try {
      await applyToRole(roleId)
      toast.success("Application submitted successfully!", { id: toastId })
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to submit application", {
        id: toastId,
      })
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col sm:max-w-xl overflow-y-auto">
        <SheetHeader className="mb-4">
          <SheetTitle>Project Quick View</SheetTitle>
        </SheetHeader>

        {isLoading ? (
          <div className="flex flex-col gap-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : project ? (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="text-2xl font-bold">{project.name}</h2>
              <div className="mt-2 flex items-center gap-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {new Date(project.start_date).toLocaleDateString()}
                    {project.end_date ? ` – ${new Date(project.end_date).toLocaleDateString()}` : " (Ongoing)"}
                  </span>
                </div>
              </div>
            </div>

            {project.description && (
              <div>
                <h3 className="font-semibold mb-1 text-sm uppercase tracking-wider text-muted-foreground">Description</h3>
                <p className="text-sm leading-relaxed">{project.description}</p>
              </div>
            )}

            <div className="flex items-center gap-3 bg-muted/50 p-3 rounded-lg border">
              <UserAvatar 
                imageUrl={project.lead.image_url} 
                firstName={project.lead.first_name} 
                lastName={project.lead.last_name} 
              />
              <div className="flex flex-col">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Project Lead</span>
                <span className="font-medium text-sm">
                  {project.lead.first_name} {project.lead.last_name}
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Open Roles</h3>
                <Badge variant="secondary"><Users className="h-3 w-3 mr-1" /> {project.roles.length}</Badge>
              </div>
              <div className="flex flex-col gap-3">
                {project.roles.map(role => (
                  <MarketplaceRoleCard 
                    key={role.id} 
                    role={role} 
                    isLead={project.is_lead}
                    remainingCapacity={project.remaining_capacity}
                    onApply={handleApply}
                  />
                ))}
              </div>
            </div>

            <div className="mt-4 border-t pt-4">
              <Button asChild className="w-full" variant="outline">
                <Link to="/collaborator/projects/detail/$projectId" params={{ projectId: project.id }} search={{ page: 1, size: 14, search: null }} onClick={() => onOpenChange(false)}>
                  View Full Details <ExternalLink className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-muted-foreground">
            Project not found.
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
