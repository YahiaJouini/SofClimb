import { useMemo, useState } from "react"
import { toast } from "react-hot-toast"
import {
  CloseCircle,
  Danger,
  DocumentText,
  FilterSearch,
  InfoCircle,
  Refresh2,
  SmsTracking,
} from "iconsax-react"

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
import { useTMSkillRequests } from "@/hooks/query/talent-manager/useTMSkillRequests"
import {
  useApproveSkillRequest,
  useBulkDeclineSkillRequests,
  useDeclineSkillRequest,
} from "@/hooks/mutations/talent-manager/useSkillRequestMutations"
import { getApiErrorMessage } from "@/lib/api-error"
import type { TMSkillRequestFiltersType } from "@/schema/filters"
import type { TMSkillRequestRow } from "@/types/talent-manager/skill-request"

type Props = {
  params: TMSkillRequestFiltersType
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onStatusChange: (status: TMSkillRequestFiltersType["status"]) => void
}

type TMSkillRequestStatus = NonNullable<TMSkillRequestFiltersType["status"]>

function isApprovedOrRejectedStatus(
  v: string,
): v is Exclude<TMSkillRequestStatus, "PENDING"> {
  return v === "APPROVED" || v === "REJECTED"
}

export function SkillRequestsContent({
  params,
  onPageChange,
  onPageSizeChange,
  onStatusChange,
}: Props) {
  const { data, isFetching, isError } = useTMSkillRequests(params)
  const { mutateAsync: approve, isPending: isApproving } =
    useApproveSkillRequest()
  const { mutateAsync: bulkDecline, isPending: isDeclining } =
    useBulkDeclineSkillRequests()
  const { mutateAsync: declineSingle, isPending: isSingleDeclining } =
    useDeclineSkillRequest()

  const [approveRow, setApproveRow] = useState<TMSkillRequestRow | null>(null)
  const [declineOpen, setDeclineOpen] = useState(false)
  const [declineReason, setDeclineReason] = useState("")
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [tableResetKey, setTableResetKey] = useState(0)
  const [singleDeclineRow, setSingleDeclineRow] =
    useState<TMSkillRequestRow | null>(null)
  const [singleDeclineReason, setSingleDeclineReason] = useState("")

  const columns = useMemo(
    () =>
      getSkillRequestColumns(
        (row) => setApproveRow(row),
        (row) => setSingleDeclineRow(row),
      ),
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
      toast.error(getApiErrorMessage(err, "Decline failed."), { id: toastId })
    }
  }

  const handleSingleDecline = async () => {
    if (!singleDeclineRow) return
    const toastId = toast.loading("Declining request…")
    try {
      await declineSingle({
        requestId: singleDeclineRow.id,
        reason: singleDeclineReason.trim() || null,
      })
      toast.success("Request declined.", { id: toastId })
      setSingleDeclineRow(null)
      setSingleDeclineReason("")
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Decline failed."), { id: toastId })
    }
  }

  if (isError) {
    return (
      <div className="text-destructive border-destructive/30 bg-destructive/5 flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border p-10 text-center">
        <CloseCircle size={40} variant="Bulk" color="currentColor" />
        <span className="text-sm font-medium">
          Failed to load skill requests.
        </span>
        <p className="text-muted-foreground max-w-sm text-xs">
          Refresh the page or try again shortly.
        </p>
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
              <Label
                htmlFor="skill-request-status"
                className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium"
              >
                <FilterSearch size={14} variant="Bold" color="currentColor" />
                Status
              </Label>
              <Select
                value={params.status ?? "PENDING"}
                onValueChange={(v) => {
                  if (v === "PENDING") {
                    onStatusChange(null)
                  } else if (isApprovedOrRejectedStatus(v)) {
                    onStatusChange(v)
                  }
                }}
              >
                <SelectTrigger id="skill-request-status" className="h-9 gap-2">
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
              className="mt-auto gap-2"
              disabled={selectedIds.length === 0}
              onClick={() => setDeclineOpen(true)}
            >
              <Danger size={18} variant="Bold" color="currentColor" />
              Decline selected
            </Button>
          </div>
        }
        emptyState={
          <div className="flex flex-col items-center justify-center gap-4 py-10">
            <div className="bg-muted flex h-14 w-14 items-center justify-center rounded-2xl">
              <DocumentText
                size={28}
                variant="Bulk"
                color="currentColor"
                className="text-muted-foreground"
              />
            </div>
            <p className="text-muted-foreground flex items-center gap-2 text-sm">
              <InfoCircle size={18} variant="Linear" color="currentColor" />
              No skill requests match this filter.
            </p>
          </div>
        }
      />

      {isFetching && (data?.items?.length ?? 0) > 0 && (
        <div className="text-muted-foreground border-border bg-card/95 pointer-events-none fixed right-6 bottom-6 z-40 flex items-center gap-2 rounded-full border px-3 py-2 text-xs shadow-lg backdrop-blur-sm">
          <Refresh2
            size={16}
            variant="Bold"
            color="currentColor"
            className="animate-spin"
          />
          Updating…
        </div>
      )}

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
              className="gap-2"
              onClick={() => {
                setDeclineOpen(false)
                setDeclineReason("")
              }}
            >
              <CloseCircle size={18} variant="Linear" color="currentColor" />
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="gap-2"
              disabled={isDeclining}
              onClick={handleBulkDecline}
            >
              <SmsTracking size={18} variant="Bold" color="currentColor" />
              Decline
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-2">
          <Label
            htmlFor="decline-reason"
            className="text-foreground flex items-center gap-2 text-sm font-medium"
          >
            <DocumentText size={16} variant="Bold" color="currentColor" />
            Rejection reason (optional)
          </Label>
          <Textarea
            id="decline-reason"
            value={declineReason}
            onChange={(e) => setDeclineReason(e.target.value)}
            placeholder="Explain why these requests are declined…"
            className="bg-input min-h-25 rounded-md p-3"
          />
        </div>
      </BaseDialog>

      <BaseDialog
        open={singleDeclineRow !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSingleDeclineRow(null)
            setSingleDeclineReason("")
          }
        }}
        title="Decline request"
        description={`Decline "${singleDeclineRow?.skill_name ?? ""}" request?`}
        className="max-w-md"
        footer={
          <div className="flex w-full justify-end gap-2 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              className="gap-2"
              onClick={() => {
                setSingleDeclineRow(null)
                setSingleDeclineReason("")
              }}
            >
              <CloseCircle size={18} variant="Linear" color="currentColor" />
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="gap-2"
              disabled={isSingleDeclining}
              onClick={handleSingleDecline}
            >
              <SmsTracking size={18} variant="Bold" color="currentColor" />
              Decline
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-2">
          <Label
            htmlFor="single-decline-reason"
            className="text-foreground flex items-center gap-2 text-sm font-medium"
          >
            <DocumentText size={16} variant="Bold" color="currentColor" />
            Rejection reason (optional)
          </Label>
          <Textarea
            id="single-decline-reason"
            value={singleDeclineReason}
            onChange={(e) => setSingleDeclineReason(e.target.value)}
            placeholder="Explain why this request is declined…"
            className="bg-input min-h-25 rounded-md p-3"
          />
        </div>
      </BaseDialog>
    </div>
  )
}
