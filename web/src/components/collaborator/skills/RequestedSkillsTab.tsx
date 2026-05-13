import { useState } from "react"
import { format } from "date-fns"
import { InfoCircle, Trash } from "iconsax-react"
import { toast } from "react-hot-toast"

import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import InputField from "@/components/global/InputField"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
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

export function RequestedSkillsTab() {
  const { data: requests, isFetching, isError } = useSkillRequests()
  const { mutateAsync: createRequest, isPending: isCreating } =
    useCreateSkillRequest()
  const { mutateAsync: cancelRequest, isPending: isCanceling } =
    useCancelSkillRequest()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [skillName, setSkillName] = useState("")

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = skillName.trim()
    if (!trimmed) {
      toast.error("Enter a skill name.")
      return
    }
    const toastId = toast.loading("Submitting request…")
    try {
      await createRequest(trimmed)
      toast.success("Request submitted.", { id: toastId })
      setSkillName("")
      setDialogOpen(false)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Could not submit request."
      toast.error(msg, { id: toastId })
    }
  }

  const handleCancel = async (id: number) => {
    const toastId = toast.loading("Removing request…")
    try {
      await cancelRequest(id)
      toast.success("Request removed.", { id: toastId })
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Could not remove request."
      toast.error(msg, { id: toastId })
    }
  }

  if (isError) {
    return (
      <div className="text-destructive flex flex-1 items-center justify-center p-6 text-sm">
        Unable to load skill requests.
      </div>
    )
  }

  const list = requests ?? []

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex shrink-0 items-center justify-between gap-3">
        <p className="text-muted-foreground max-w-xl text-sm">
          Request skills that are not yet in the company registry. HR will review
          each request and either add the skill to your profile or decline with a
          reason.
        </p>
        <Button type="button" onClick={() => setDialogOpen(true)}>
          Request Skill
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {isFetching && list.length === 0 ? (
          <div className="text-muted-foreground flex flex-1 items-center justify-center p-8 text-sm">
            Loading…
          </div>
        ) : list.length === 0 ? (
          <div className="border-border bg-card text-muted-foreground flex flex-col items-center justify-center rounded-xl border border-dashed p-10 text-center text-sm">
            No skill requests yet. Use &quot;Request Skill&quot; when you need a
            missing capability added to the taxonomy.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((req) => (
              <Card key={req.id} className="border-border overflow-hidden">
                <CardContent className="flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-foreground font-medium">
                      {req.skill_name}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      {req.status === "PENDING" && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive h-8 w-8"
                          disabled={isCanceling}
                          onClick={() => handleCancel(req.id)}
                          aria-label="Cancel request"
                        >
                          <Trash size={18} variant="Outline" color="currentColor" />
                        </Button>
                      )}
                      {req.status === "REJECTED" && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="text-muted-foreground h-8 w-8"
                              aria-label="Rejection details"
                            >
                              <InfoCircle
                                size={18}
                                variant="Outline"
                                color="currentColor"
                              />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent
                            side="left"
                            className="max-w-xs text-left"
                          >
                            {req.rejection_reason?.trim()
                              ? req.rejection_reason
                              : "No reason was provided."}
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={STATUS_VARIANT[req.status]}>
                      {req.status}
                    </Badge>
                    <span className="text-muted-foreground text-xs">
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
        onOpenChange={setDialogOpen}
        title="Request a skill"
        description="Describe the skill as you would like it to appear after HR approval. Duplicates of registry skills are blocked automatically."
        className="max-w-md"
        footer={
          <DialogFormActions
            formId={REQUEST_FORM_ID}
            loading={isCreating}
            disabled={!skillName.trim()}
            submitText="Submit"
            onCancel={() => {
              setSkillName("")
              setDialogOpen(false)
            }}
          />
        }
      >
        <form
          id={REQUEST_FORM_ID}
          className="flex flex-col gap-4"
          onSubmit={handleSubmitRequest}
        >
          <InputField
            label="Skill name"
            placeholder="e.g. Temporal workflow orchestration"
            value={skillName}
            onChange={(v) => setSkillName(v)}
            hasError={false}
            autoFocus
          />
        </form>
      </BaseDialog>
    </div>
  )
}
