import { zodResolver } from "@hookform/resolvers/zod"
import {
    AddSquare,
    CloseCircle,
    DocumentText,
    FilterSearch,
    MessageQuestion,
    Note1,
    SearchNormal1,
} from "iconsax-react"
import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "react-hot-toast"

import { BaseDialog } from "@/components/global/BaseDialog"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import InputField from "@/components/global/InputField"
import { SearchInput } from "@/components/global/SearchInput"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/ui/data-table"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    useCancelSkillRequest,
    useCreateSkillRequest,
    useSkillRequests,
} from "@/hooks/query/collaborator/useSkillRequests"
import { getApiErrorMessage } from "@/lib/api-error"
import type { CollaboratorSkillsFiltersType } from "@/schema/filters"
import {
    collaboratorSkillRequestFormSchema,
    type CollaboratorSkillRequestFormValues,
} from "@/schema/skill-request"
import { getRequestedSkillsColumns } from "./requested-skills-columns"

const REQUEST_FORM_ID = "collaborator-skill-request-form"

type Props = {
  page: number
  size: number
  search: string | null
  requestStatus: CollaboratorSkillsFiltersType["requestStatus"]
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSearchChange: (search: string | null) => void
  onRequestStatusChange: (
    status: CollaboratorSkillsFiltersType["requestStatus"],
  ) => void
}

export function RequestedSkillsTab({
  page,
  size,
  search,
  requestStatus,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
  onRequestStatusChange,
}: Props) {
  const { data: pageData, isFetching, isError } = useSkillRequests({
    page,
    size,
    search,
    status: requestStatus,
  })
  const { mutateAsync: createRequest, isPending: isCreating } =
    useCreateSkillRequest()
  const { mutateAsync: cancelRequest } =
    useCancelSkillRequest()

  const form = useForm<CollaboratorSkillRequestFormValues>({
    resolver: zodResolver(collaboratorSkillRequestFormSchema),
    defaultValues: { skill_name: "" },
    mode: "onChange",
  })

  const [dialogOpen, setDialogOpen] = useState(false)
  const [cancelingRequestId, setCancelingRequestId] = useState<number | null>(null)

  useEffect(() => {
    if (dialogOpen) {
      form.reset({ skill_name: "" })
    }
  }, [dialogOpen, form])

  const skillNameWatch = form.watch("skill_name")
  const canSubmit = skillNameWatch.trim().length > 0

  const handleSubmitRequest = async (values: CollaboratorSkillRequestFormValues) => {
    const toastId = toast.loading("Submitting request…")
    try {
      await createRequest(values.skill_name)
      toast.success("Request submitted.", { id: toastId })
      form.reset({ skill_name: "" })
      setDialogOpen(false)
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Could not submit request."), {
        id: toastId,
      })
    }
  }

  const handleCancel = async () => {
    if (cancelingRequestId === null) return
    try {
      await cancelRequest(cancelingRequestId)
      setCancelingRequestId(null)
    } catch (error) {
      // Error handled by mutation
    }
  }

  const columns = useMemo(
    () => getRequestedSkillsColumns(setCancelingRequestId),
    [],
  )

  const rows = pageData?.items ?? []

  const cancelingRequest = useMemo(
    () => rows.find((r) => r.id === cancelingRequestId),
    [rows, cancelingRequestId],
  )

  if (isError) {
    return (
      <div className="text-destructive border-destructive/30 bg-destructive/5 flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border p-8 text-center">
        <CloseCircle size={40} variant="Bulk" color="currentColor" />
        <p className="text-sm font-medium">Unable to load skill requests.</p>
        <p className="text-muted-foreground max-w-sm text-xs">
          Check your connection and try again from the Skills page in a moment.
        </p>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5">
      <div className="border-border bg-card/40 flex shrink-0 flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex gap-3">
          <div className="bg-primary/10 text-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
            <MessageQuestion size={22} variant="Bulk" color="currentColor" />
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-foreground flex items-center gap-2 text-sm font-semibold tracking-tight">
              <Note1 size={16} variant="Bold" color="currentColor" />
              Requested skills queue
            </p>
            <p className="text-muted-foreground max-w-xl text-xs leading-relaxed sm:text-sm">
              Submit names that are missing from the registry. Talent Manager reviews each row;
              if approved, the skill is created and linked to your profile.
            </p>
          </div>
        </div>
        <Button
          type="button"
          onClick={() => setDialogOpen(true)}
          className="shrink-0 gap-2 shadow-sm transition-shadow hover:shadow-md"
        >
          <AddSquare size={20} variant="Bold" color="currentColor" />
          Request skill
        </Button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <DataTable
          columns={columns}
          data={rows}
          total={pageData?.total ?? 0}
          page={pageData?.page ?? page}
          pageSize={pageData?.size ?? size}
          pages={pageData?.pages ?? 0}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          isLoading={isFetching}
          enableRowSelection={false}
          toolbarSlot={
            <div className="flex w-full flex-wrap items-end gap-3">
              <SearchInput
                value={search}
                onSearchChange={onSearchChange}
                placeholder="Search requested skills…"
              />
              <div className="flex min-w-[12rem] flex-col gap-1.5">
                <Label
                  htmlFor="collab-skill-request-status"
                  className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium"
                >
                  <FilterSearch size={14} variant="Bold" color="currentColor" />
                  Status
                </Label>
                <Select
                  value={requestStatus ?? "ALL"}
                  onValueChange={(v) => {
                    if (v === "ALL") {
                      onRequestStatusChange(null)
                    } else if (v === "PENDING" || v === "APPROVED" || v === "REJECTED") {
                      onRequestStatusChange(v)
                    }
                  }}
                >
                  <SelectTrigger id="collab-skill-request-status" className="h-9 gap-2">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All</SelectItem>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="APPROVED">Approved</SelectItem>
                    <SelectItem value="REJECTED">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          }
          emptyState={
            <div className="flex h-full flex-col items-center justify-center gap-4 py-10">
              <div className="bg-muted flex h-16 w-16 items-center justify-center rounded-2xl">
                <SearchNormal1
                  size={36}
                  variant="Bulk"
                  color="currentColor"
                  className="text-muted-foreground"
                />
              </div>
              <div className="space-y-1 text-center">
                <p className="text-foreground text-sm font-semibold">No requests match</p>
                <p className="text-muted-foreground mx-auto max-w-sm text-xs leading-relaxed">
                  {search || requestStatus
                    ? "Try clearing search or status filters."
                    : 'When a capability is not in the library, use "Request skill" and describe it clearly for the Talent Manager.'}
                </p>
              </div>
            </div>
          }
        />
      </div>

      <ConfirmDialog
        open={cancelingRequestId !== null}
        onOpenChange={(open) => !open && setCancelingRequestId(null)}
        resourceName={cancelingRequest?.skill_name || "Skill Request"}
        title={`Cancel request for "${cancelingRequest?.skill_name}"?`}
        description="This will permanently delete this skill request. You can always submit a new one later."
        confirmText="Cancel request"
        successMessage="Request removed successfully"
        onConfirm={handleCancel}
      />

      <BaseDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            form.reset({ skill_name: "" })
          }
          setDialogOpen(open)
        }}
        title="Request a skill"
        description="Describe the skill as you would like it to appear after Talent Manager approval. Names that already exist in the registry cannot be requested again."
        className="max-w-md"
        footer={
          <DialogFormActions
            formId={REQUEST_FORM_ID}
            loading={isCreating}
            disabled={!canSubmit}
            submitText="Submit request"
            onCancel={() => {
              form.reset({ skill_name: "" })
              setDialogOpen(false)
            }}
          />
        }
      >
        <Form {...form}>
          <form
            id={REQUEST_FORM_ID}
            className="flex flex-col gap-4"
            onSubmit={form.handleSubmit(handleSubmitRequest)}
          >
            <FormField
              control={form.control}
              name="skill_name"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormControl>
                    <InputField
                      value={field.value}
                      onBlur={field.onBlur}
                      label="Skill name"
                      placeholder="e.g. Temporal workflow orchestration"
                      icon={
                        <DocumentText
                          size={18}
                          variant="Outline"
                          color="currentColor"
                        />
                      }
                      hasError={!!fieldState.error}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </BaseDialog>
    </div>
  )
}
