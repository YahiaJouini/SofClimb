import { useMemo, useState } from "react"
import { AlertCircle, ClipboardList } from "lucide-react"


import { DataTable } from "@/components/ui/data-table"
import { TableSearchInput } from "@/components/global/TableSearchInput"
import { getApplicationColumns } from "./columns"
import { useMyApplications } from "@/hooks/query/collaborator/useMyApplications"
import { useWithdrawApplication } from "@/hooks/mutations/collaborator/useApplicationMutations"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import type { MyApplication } from "@/types/collaborator/project"
import { ApplicationDetailsDialog } from "./ApplicationDetailsDialog"

type Props = {
  search: { page: number; size: number; search: string | null }
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSearchChange: (search: string | null) => void
}

export function MyApplicationsContent({
  search,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
}: Props) {
  const [withdrawTarget, setWithdrawTarget] = useState<MyApplication | null>(
    null,
  )
  const [detailsTarget, setDetailsTarget] = useState<MyApplication | null>(null)

  const { data, isLoading, isError } = useMyApplications(search)
  const { mutateAsync: withdrawApplication } = useWithdrawApplication()

  const columns = useMemo(
    () => getApplicationColumns(setDetailsTarget, setWithdrawTarget),
    [],
  )

  const applications = data?.items ?? []

  return (
    <div className="min-h-content-area flex flex-col">
      {/* Header */}
      <div className="mb-6">
        <div>
          <h2 className="text-foreground text-2xl font-bold tracking-tight">
            My Applications
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Track the status of your project applications and view feedback.
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="border-border bg-card flex flex-1 flex-col overflow-hidden rounded-xl border shadow-sm">
        {isError ? (
          <div className="flex h-105 flex-col items-center justify-center gap-3">
            <div className="bg-destructive/10 rounded-full p-3">
              <AlertCircle className="text-destructive h-6 w-6" />
            </div>
            <p className="text-sm font-semibold">
              Failed to load applications.
            </p>
            <p className="text-muted-foreground text-xs">
              Please try refreshing the page.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-auto p-4 sm:p-5">
            <DataTable
              columns={columns}
              data={applications}
              total={data?.total ?? 0}
              page={search.page}
              pageSize={search.size}
              pages={data?.pages ?? 0}
              onPageChange={onPageChange}
              onPageSizeChange={onPageSizeChange}
              isLoading={isLoading}
              toolbarSlot={
                <TableSearchInput
                  value={search.search}
                  onSearchChange={onSearchChange}
                  placeholder="Search applications..."
                />
              }
              emptyState={<EmptyState />}
            />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!withdrawTarget}
        onOpenChange={(open) => !open && setWithdrawTarget(null)}
        resourceName="Application"
        title="Withdraw this application?"
        description={`Are you sure you want to withdraw your application for "${withdrawTarget?.role_title ?? ""}"? This action cannot be undone.`}
        confirmText="Withdraw"
        successMessage="Application withdrawn"
        onConfirm={async () => {
          if (!withdrawTarget) return
          await withdrawApplication(withdrawTarget.id)
        }}
      />

      <ApplicationDetailsDialog
        application={detailsTarget}
        open={!!detailsTarget}
        onOpenChange={(open) => !open && setDetailsTarget(null)}
      />
    </div>
  )
}

function EmptyState() {
  return (
    <div className="border-border bg-muted/10 flex h-full min-h-64 flex-col items-center justify-center rounded-xl border border-dashed px-6 text-center">
      <div className="bg-muted mb-5 rounded-full p-4">
        <ClipboardList className="text-muted-foreground h-8 w-8" />
      </div>
      <h3 className="text-foreground text-lg font-semibold tracking-tight">
        No applications yet
      </h3>
      <p className="text-muted-foreground mt-1 mb-6 max-w-sm text-sm leading-relaxed">
        Browse the marketplace and apply to projects that match your skills and
        interests.
      </p>
    </div>
  )
}
