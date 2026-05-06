import { useMemo, useState } from "react"
import { Filter, Inbox, Users } from "lucide-react"
import { PageHeader } from "@/components/global/PageHeader"
import { toast } from "react-hot-toast"

import { useAllApplicationsFiltered, useProjects } from "@/hooks/query/hr/useProjects"
import { useReviewApplication } from "@/hooks/mutations/hr/useProjectMutations"
import type {
  ApplicationReviewStatus,
  ApplicationStatus,
  ProjectApplication,
} from "@/types/project"
import {
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_ORDER,
} from "@/config/constants"

import { DataTable } from "@/components/ui/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { CandidateProfileDialog } from "@/components/hr/collaborators/CandidateProfileDialog"
import {
  RejectionDialog,
  type RejectionData,
} from "@/components/hr/projects/details/RejectionDialog"
import { getApplicationColumns } from "./columns"

// Helper to safely extract error messages
const getErrorMessage = (err: unknown): string => {
  if (err && typeof err === "object" && "response" in err) {
    const response = (err as Record<string, any>).response
    return response?.data?.message ?? "An unexpected error occurred"
  }
  if (err instanceof Error) return err.message
  return "An unexpected error occurred"
}

export function StaffingFunnelContent() {
  const [projectId, setProjectId] = useState<string | null>(null)
  const [roleId, setRoleId] = useState<number | null>(null)
  const [q, setQ] = useState("")

  const [profileId, setProfileId] = useState<string | null>(null)
  const [rejectionApp, setRejectionApp] = useState<ProjectApplication | null>(
    null,
  )
  const [statusFilters, setStatusFilters] = useState<Set<ApplicationStatus>>(
    new Set(["PENDING", "REVIEWING", "INTERVIEWING", "OFFER_EXTENDED"]),
  )

  const statusParam = useMemo(
    () => (statusFilters.size > 0 ? Array.from(statusFilters) : undefined),
    [statusFilters],
  )

  const { data: applications, isLoading } = useAllApplicationsFiltered({
    status: statusParam,
    projectId: projectId ?? undefined,
    roleId: roleId ?? undefined,
    q: q.trim() || undefined,
  })

  const { data: projectsPage } = useProjects({
    page: 1,
    size: 200,
    search: null,
  })

  const { mutateAsync: reviewApp, isPending } = useReviewApplication(0, "")

  const handleStatusChange = async (
    app: ProjectApplication,
    newStatus: ApplicationReviewStatus,
  ) => {
    if (newStatus === "REJECTED") {
      setRejectionApp(app)
      return
    }

    const toastId = toast.loading(
      `Updating status to ${APPLICATION_STATUS_LABELS[newStatus as ApplicationStatus]}...`,
    )
    try {
      await reviewApp({
        applicationId: app.id,
        payload: { status: newStatus },
      })
      toast.success(`Status updated successfully`, { id: toastId })
    } catch (err: unknown) {
      toast.error(getErrorMessage(err), { id: toastId })
    }
  }

  const handleRejection = async (data: RejectionData) => {
    if (!rejectionApp) return
    const toastId = toast.loading("Rejecting application...")
    try {
      await reviewApp({
        applicationId: rejectionApp.id,
        payload: {
          status: "REJECTED",
          rejection_category: data.category,
          internal_notes: data.notes,
        },
      })
      toast.success("Application rejected", { id: toastId })
      setRejectionApp(null)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err), { id: toastId })
    }
  }

  const rolesForSelectedProject = useMemo(() => {
    if (!applications || !projectId) return []
    const map = new Map<number, string>()
    for (const app of applications) {
      if (app.project_id === projectId && app.role_id && app.role_title) {
        map.set(app.role_id, app.role_title)
      }
    }
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }))
  }, [applications, projectId])

  const columns = useMemo(
    () =>
      getApplicationColumns({
        onViewProfile: setProfileId,
        onChangeStatus: handleStatusChange,
      }),
    [handleStatusChange],
  )

  const toggleStatusFilter = (status: ApplicationStatus) => {
    setStatusFilters((prev) => {
      const next = new Set(prev)
      next.has(status) ? next.delete(status) : next.add(status)
      return next
    })
  }

  const clearFilters = () => setStatusFilters(new Set())

  return (
    <div className="min-h-content-area flex w-full flex-col overflow-hidden">
      <PageHeader
        title="Talent Pipeline"
        description="Bird's-eye view of all applications across all projects."
        icon={Users}
      />

      {/* Table Container */}
      <div className="border-border bg-card flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border shadow-sm">
        <div className="flex-1 overflow-auto">
          <DataTable
            columns={columns}
            data={applications ?? []}
            total={applications?.length ?? 0}
            page={1}
            pages={1}
            onPageChange={() => { }}
            searchColumn="project_name"
            searchPlaceholder="Search by project name..."
            isLoading={isLoading}
            emptyState={
              <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                <div className="bg-muted mb-3 flex h-16 w-16 items-center justify-center rounded-full">
                  <Inbox className="text-muted-foreground h-8 w-8" />
                </div>
                <h3 className="text-lg font-semibold tracking-tight">
                  No applications found
                </h3>
                <p className="text-muted-foreground mt-1 text-sm">
                  {statusFilters.size > 0
                    ? "No applications match the selected status filters."
                    : "There are currently no applications in the system."}
                </p>
              </div>
            }
            toolbarSlot={
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <Input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search candidate, project, role…"
                    className="h-9 w-64"
                  />

                  <Select
                    value={projectId ?? "all"}
                    onValueChange={(val) => {
                      const next = val === "all" ? null : val
                      setProjectId(next)
                      setRoleId(null)
                    }}
                  >
                    <SelectTrigger className="h-9 w-56">
                      <SelectValue placeholder="Project" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All projects</SelectItem>
                      {(projectsPage?.items ?? []).map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={roleId ? String(roleId) : "all"}
                    onValueChange={(val) =>
                      setRoleId(val === "all" ? null : Number(val))
                    }
                    disabled={!projectId}
                  >
                    <SelectTrigger className="h-9 w-56">
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All roles</SelectItem>
                      {rolesForSelectedProject.map((r) => (
                        <SelectItem key={r.id} value={String(r.id)}>
                          {r.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {statusFilters.size > 0 && (
                  <Button
                    variant="ghost"
                    onClick={clearFilters}
                    className="h-9 text-xs"
                  >
                    Clear filters
                  </Button>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="h-9 gap-2 text-sm">
                      <Filter className="text-muted-foreground h-4 w-4" />
                      <span>Filter Status</span>
                      {statusFilters.size > 0 && (
                        <span className="bg-primary text-primary-foreground ml-1 flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium">
                          {statusFilters.size}
                        </span>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Pipeline Stages</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {APPLICATION_STATUS_ORDER.map((status) => {
                      const isSelected = statusFilters.has(
                        status as ApplicationStatus,
                      )
                      return (
                        <DropdownMenuCheckboxItem
                          key={status}
                          checked={isSelected}
                          onCheckedChange={() =>
                            toggleStatusFilter(status as ApplicationStatus)
                          }
                        >
                          {APPLICATION_STATUS_LABELS[status]}
                        </DropdownMenuCheckboxItem>
                      )
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            }
          />
        </div>
      </div>

      <CandidateProfileDialog
        collaboratorId={profileId}
        open={!!profileId}
        onOpenChange={(open) => !open && setProfileId(null)}
      />

      {rejectionApp && (
        <RejectionDialog
          open={!!rejectionApp}
          onOpenChange={(open) => !open && setRejectionApp(null)}
          onConfirm={handleRejection}
          isLoading={isPending}
        />
      )}
    </div>
  )
}
