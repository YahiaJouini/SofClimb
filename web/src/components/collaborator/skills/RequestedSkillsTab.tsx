import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import {
  AddSquare,
  Calendar2,
  Clock,
  CloseCircle,
  DocumentText,
  InfoCircle,
  MessageQuestion,
  Note1,
  Refresh2,
  SearchNormal1,
  TickCircle,
  Trash,
} from "iconsax-react"
import { toast } from "react-hot-toast"

import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import InputField from "@/components/global/InputField"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { getApiErrorMessage } from "@/lib/api-error"
import {
  collaboratorSkillRequestFormSchema,
  type CollaboratorSkillRequestFormValues,
} from "@/schema/skill-request"
import {
  useCancelSkillRequest,
  useCreateSkillRequest,
  useSkillRequests,
} from "@/hooks/query/collaborator/useSkillRequests"
import type { SkillRequestStatus } from "@/types/collaborator/skill-request"

const REQUEST_FORM_ID = "collaborator-skill-request-form"

const STATUS_VARIANT: Record<
  SkillRequestStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  PENDING: "secondary",
  APPROVED: "default",
  REJECTED: "destructive",
}

function StatusBadge({ status }: { status: SkillRequestStatus }) {
  const icon =
    status === "APPROVED" ? (
      <TickCircle size={14} variant="Bold" color="currentColor" className="shrink-0" />
    ) : status === "REJECTED" ? (
      <CloseCircle size={14} variant="Bold" color="currentColor" className="shrink-0" />
    ) : (
      <Clock size={14} variant="Bold" color="currentColor" className="shrink-0" />
    )
  return (
    <Badge variant={STATUS_VARIANT[status]} className="gap-1.5 pr-2.5 font-medium">
      {icon}
      {status}
    </Badge>
  )
}

export function RequestedSkillsTab() {
  const { data: requests, isFetching, isError } = useSkillRequests()
  const { mutateAsync: createRequest, isPending: isCreating } =
    useCreateSkillRequest()
  const { mutateAsync: cancelRequest, isPending: isCanceling } =
    useCancelSkillRequest()

  const form = useForm<CollaboratorSkillRequestFormValues>({
    resolver: zodResolver(collaboratorSkillRequestFormSchema),
    defaultValues: { skill_name: "" },
    mode: "onChange",
  })

  const [dialogOpen, setDialogOpen] = useState(false)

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

  const handleCancel = async (id: number) => {
    const toastId = toast.loading("Removing request…")
    try {
      await cancelRequest(id)
      toast.success("Request removed.", { id: toastId })
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Could not remove request."), {
        id: toastId,
      })
    }
  }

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

  const list = requests ?? []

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
              Submit names that are missing from the registry. HR reviews each row;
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

      <div className="min-h-0 flex-1 overflow-y-auto">
        {isFetching && list.length === 0 ? (
          <div className="text-muted-foreground flex flex-1 flex-col items-center justify-center gap-3 py-16">
            <Refresh2
              size={36}
              variant="Bulk"
              color="currentColor"
              className="animate-spin"
            />
            <p className="text-sm font-medium">Loading your requests…</p>
          </div>
        ) : list.length === 0 ? (
          <div className="border-border bg-muted/20 flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed px-6 py-14 text-center">
            <div className="bg-muted flex h-16 w-16 items-center justify-center rounded-2xl">
              <SearchNormal1
                size={36}
                variant="Bulk"
                color="currentColor"
                className="text-muted-foreground"
              />
            </div>
            <div className="space-y-1">
              <p className="text-foreground text-sm font-semibold">No requests yet</p>
              <p className="text-muted-foreground mx-auto max-w-sm text-xs leading-relaxed">
                When a capability is not in the library, open{" "}
                <span className="text-foreground font-medium">Request skill</span> and
                describe it clearly for HR.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((req) => (
              <Card
                key={req.id}
                className="border-border hover:border-primary/25 group overflow-hidden transition-colors"
              >
                <CardContent className="flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2">
                      <DocumentText
                        size={18}
                        variant="Bold"
                        color="currentColor"
                        className="text-primary mt-0.5 shrink-0"
                      />
                      <span className="text-foreground leading-snug font-medium">
                        {req.skill_name}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      {req.status === "PENDING" && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8"
                              disabled={isCanceling}
                              onClick={() => handleCancel(req.id)}
                              aria-label="Remove pending request"
                            >
                              <Trash size={18} variant="Outline" color="currentColor" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="left">Remove this pending request</TooltipContent>
                        </Tooltip>
                      )}
                      {req.status === "REJECTED" && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="text-muted-foreground hover:bg-muted h-8 w-8"
                              aria-label="View rejection reason"
                            >
                              <InfoCircle
                                size={18}
                                variant="Bold"
                                color="currentColor"
                              />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="left" className="max-w-xs text-left">
                            {req.rejection_reason?.trim()
                              ? req.rejection_reason
                              : "No reason was provided."}
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={req.status} />
                    <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                      <Calendar2 size={14} variant="Linear" color="currentColor" />
                      {format(new Date(req.created_at), "MMM d, yyyy")}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <BaseDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            form.reset({ skill_name: "" })
          }
          setDialogOpen(open)
        }}
        title="Request a skill"
        description="Describe the skill as you would like it to appear after HR approval. Names that already exist in the registry cannot be requested again."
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
