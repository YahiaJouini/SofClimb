import { useMemo, useState } from "react"
import { toast } from "react-hot-toast"
import { InfoCircle } from "iconsax-react"

import { DataTable } from "@/components/ui/data-table"
import { BaseDialog } from "@/components/global/BaseDialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getSkillRequestColumns } from "./columns"
import { ApproveSkillDialog } from "./ApproveSkillDialog"
import { useHRSkillRequests } from "@/hooks/query/hr/useHrSkillRequests"
import {
  useApproveSkillRequest,
  useBulkDeclineSkillRequests,
} from "@/hooks/mutations/hr/useSkillRequestMutations"
import type { HrSkillRequestFiltersType } from "@/schema/filters"
import type { HrSkillRequestRow } from "@/types/hr/skill-request"

type Props = {
  params: HrSkillRequestFiltersType
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onStatusChange: (status: HrSkillRequestFiltersType["status"]) => void
}

export function SkillRequestsContent({
  params,
  onPageChange,
  onPageSizeChange,
  onStatusChange,
}: Props) {
  const { data, isFetching, isError } = useHRSkillRequests(params)
  const { mutateAsync: approve, isPending: isApproving } = useApproveSkillRequest()
  const { mutateAsync: bulkDecline, isPending: isDeclining } =
    useBulkDeclineSkillRequests()

  const [approveRow, setApproveRow] = useState<HrSkillRequestRow | null>(null)
  const [declineOpen, setDeclineOpen] = useState(false)
  const [declineReason, setDeclineReason] = useState("")
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [tableResetKey, setTableResetKey] = useState(0)

  const columns = useMemo(
    () => getSkillRequestColumns((row) => setApproveRow(row)),
    [],
  )

  const handleBulkDecline = async () => {
    if (selectedIds.length === 0) return
    const toastId = toast.loading("Declining requests…")
    try {
      await bulkDecline({
        request_ids: selectedIds,
        reason: declineReason.trim() || null,
      })
      toast.success("Selected requests were declined.", { id: toastId })
      setDeclineOpen(false)
      setDeclineReason("")
      setSelectedIds([])
      setTableResetKey((k) => k + 1)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Decline failed."
      toast.error(msg, { id: toastId })
    }
  }

  if (isError) {
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <InfoCircle size="24" variant="Outline" color="currentColor" />
        <span className="text-sm font-medium">Failed to load skill requests.</span>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-hidden">
      <DataTable
        key={tableResetKey}
        columns={columns}
        data={data?.items ?? []}
        total={data?.total ?? 0}
        page={data?.page ?? 1}
        pageSize={data?.size ?? params.size}
        pages={data?.pages ?? 0}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        isLoading={isFetching}
        onSelectionChange={setSelectedIds}
        toolbarSlot={
          <div className="flex w-full flex-wrap items-center gap-3">
            <div className="flex min-w-[12rem] flex-col gap-1.5">
              <Label htmlFor="skill-request-status" className="text-xs">
                Status
              </Label>
              <Select
                value={params.status ?? "PENDING"}
                onValueChange={(v) => {
                  if (v === "PENDING") {
                    onStatusChange(null)
                  } else {
                    onStatusChange(v as HrSkillRequestFiltersType["status"])
                  }
                }}
              >
                <SelectTrigger id="skill-request-status" className="h-9">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="mt-auto"
              disabled={selectedIds.length === 0}
              onClick={() => setDeclineOpen(true)}
            >
              Decline selected
            </Button>
          </div>
        }
        emptyState={
          <div className="flex flex-col items-center justify-center gap-3 py-8">
            <p className="text-muted-foreground text-sm">
              No skill requests match this filter.
            </p>
          </div>
        }
      />

      <ApproveSkillDialog
        open={approveRow !== null}
        onOpenChange={(open) => !open && setApproveRow(null)}
        row={approveRow}
        isSubmitting={isApproving}
        onApprove={async (requestId, payload) => {
          await approve({ requestId, payload })
        }}
      />

      <BaseDialog
        open={declineOpen}
        onOpenChange={setDeclineOpen}
        title="Decline selected requests"
        description={`${selectedIds.length} pending request(s) will be marked as rejected.`}
        className="max-w-md"
        footer={
          <div className="flex w-full justify-end gap-2 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDeclineOpen(false)
                setDeclineReason("")
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeclining}
              onClick={handleBulkDecline}
            >
              Decline
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="decline-reason" className="text-sm">
            Rejection reason (optional)
          </Label>
          <Textarea
            id="decline-reason"
            value={declineReason}
            onChange={(e) => setDeclineReason(e.target.value)}
            placeholder="Explain why these requests are declined…"
            rows={4}
            className="resize-none"
          />
        </div>
      </BaseDialog>
    </div>
  )
}
