import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog"
import { useMarketplaceProject } from "@/hooks/query/collaborator/useMarketplace"
import { useApplyToRole } from "@/hooks/mutations/collaborator/useApplicationMutations"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Users, ExternalLink, ShieldCheck, Briefcase } from "lucide-react"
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

export function MarketplaceQuickViewDialog({ projectId, open, onOpenChange }: Props) {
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl p-0 gap-0 overflow-hidden border-none shadow-2xl">
        {isLoading ? (
          <div className="p-8 flex flex-col gap-6">
            <Skeleton className="h-8 w-1/3" />
            <div className="flex gap-4 items-center">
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
        ) : project ? (
          <>
            {/* Header / Hero Section */}
            <div className="relative bg-muted/30 p-6 md:p-8 border-b">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-background/50 backdrop-blur-sm px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider">
                      Project Overview
                    </Badge>
                  </div>
                  
                  <DialogTitle className="text-3xl font-bold tracking-tight">
                    {project.name}
                  </DialogTitle>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(project.start_date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                        {project.end_date ? ` – ${new Date(project.end_date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}` : " (Ongoing)"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="h-4 w-4" />
                      <span>{project.roles.length} Open Roles</span>
                    </div>
                  </div>
                </div>

                {/* Project Lead Card */}
                <div className="shrink-0 flex items-center gap-3 bg-background/60 backdrop-blur-md p-3 px-4 rounded-xl border shadow-sm self-start md:self-center">
                  <UserAvatar 
                    imageUrl={project.lead.image_url} 
                    firstName={project.lead.first_name} 
                    lastName={project.lead.last_name}
                    className="h-10 w-10 border-2 border-primary/10"
                  />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground leading-none mb-1 text-xs">Lead</span>
                    <span className="font-semibold text-sm">
                      {project.lead.first_name} {project.lead.last_name}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Content Area */}
            <div className="max-h-[60vh] overflow-y-auto p-6 md:p-8 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Left Column: Description */}
                <div className="md:col-span-1 space-y-6">
                  <div>
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">
                      <Briefcase className="h-3 w-3" /> Description
                    </h4>
                    <p className="text-sm leading-relaxed text-foreground/80">
                      {project.description || "No project description provided."}
                    </p>
                  </div>
                  
                  <div className="pt-4 border-t border-dashed">
                      <div className="bg-primary/5 rounded-lg p-4 border border-primary/10">
                          <p className="text-xs text-primary/70 font-medium italic">
                              "Contribute your talent to this mission and help us achieve our goals together."
                          </p>
                      </div>
                  </div>
                </div>

                {/* Right Column: Roles */}
                <div className="md:col-span-2 space-y-6">
                  <div className="flex items-center justify-between">
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                      <ShieldCheck className="h-3 w-3" /> Available Positions
                    </h4>
                    <Badge variant="secondary" className="font-mono text-[10px]">{project.roles.length} TOTAL</Badge>
                  </div>
                  
                  <div className="flex flex-col gap-4">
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
              </div>
            </div>

            {/* Footer */}
            <DialogFooter className="p-4 border-t sm:justify-between items-center bg-muted/10">
                <p className="text-[10px] text-muted-foreground italic px-2 hidden sm:block">
                    Need more info? Explore the full project dashboard.
                </p>
              <div className="flex gap-3 w-full sm:w-auto">
                <Button variant="ghost" onClick={() => onOpenChange(false)} size="sm">
                  Close
                </Button>
                <Button asChild className="flex-1 sm:flex-none shadow-lg shadow-primary/20" size="sm">
                    <Link to="/collaborator/projects/detail/$projectId" params={{ projectId: project.id }} search={{ page: 1, size: 14, search: null }} onClick={() => onOpenChange(false)}>
                    Go to Project Dashboard <ExternalLink className="ml-2 h-3.5 w-3.5" />
                    </Link>
                </Button>
              </div>
            </DialogFooter>
          </>
        ) : (
          <div className="py-12 text-center flex flex-col items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                <Users className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground font-medium">Project not found or no longer active.</p>
            <Button variant="outline" onClick={() => onOpenChange(false)}>Back to Marketplace</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
