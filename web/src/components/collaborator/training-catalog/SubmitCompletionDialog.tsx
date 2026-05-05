import React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Warning2 } from "iconsax-react"

import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { Form } from "@/components/ui/form"
import MediaAttachmentManager from "@/components/global/MediaAttachmentManager"
import { useAttachmentsUpload } from "@/hooks/useAttachmentsUpload"
import type { PendingAttachment, AttachmentCreate } from "@/types/attachment"

import { SubmitCompletionSchema, type SubmitCompletionFormValues } from "@/schema/training-catalog"
import type { MyEnrollment } from "@/types/collaborator/training-catalog"
import type { BaseDialogProps } from "@/types/dialog"

type Props = BaseDialogProps & {
  enrollment: MyEnrollment
  mode?: "submit" | "resubmit"
  onSubmit: (enrollmentId: string, attachments: AttachmentCreate[]) => Promise<unknown>
}

const FORM_ID = "submit-completion-form"

export function SubmitCompletionDialog({
  open,
  onOpenChange,
  enrollment,
  mode = "submit",
  onSubmit,
}: Props) {
  const isResubmit = mode === "resubmit"
  const [pendingAttachments, setPendingAttachments] = React.useState<PendingAttachment[]>([])
  const { processAttachments } = useAttachmentsUpload()

  React.useEffect(() => {
    if (open) {
      if (enrollment.attachments && enrollment.attachments.length > 0) {
        setPendingAttachments(
          enrollment.attachments.map((att) => ({ state: "EXISTING" as const, data: att }))
        )
      } else {
        setPendingAttachments([])
      }
    }
  }, [open, enrollment])

  const form = useForm<SubmitCompletionFormValues>({
    resolver: zodResolver(SubmitCompletionSchema),
    defaultValues: {},
  })

  const handleSubmit = async (_values: SubmitCompletionFormValues) => {
    const toastId = toast.loading(
      isResubmit ? "Re-submitting certificate…" : "Submitting certificate…",
    )

    try {
      if (pendingAttachments.length === 0) {
        toast.error("Please add at least one media or link.", { id: toastId })
        return
      }

      const uploadedAttachments = await processAttachments(pendingAttachments)
      await onSubmit(enrollment.id, uploadedAttachments)
      toast.success(
        isResubmit
          ? "Certificate re-submitted for verification!"
          : "Certificate submitted for verification!",
        { id: toastId },
      )
      onOpenChange(false)
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      toast.error(message ?? "Submission failed.", { id: toastId })
    }
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isResubmit ? "Re-submit Certificate" : "Submit Completion"}
      description={
        isResubmit
          ? `Re-upload a new certificate for "${enrollment.training.title}".`
          : `Upload your certificate of completion for "${enrollment.training.title}".`
      }
      footer={
        <DialogFormActions
          formId={FORM_ID}
          submitText={isResubmit ? "Re-submit" : "Submit"}
          disabled={form.formState.isSubmitting}
          loading={form.formState.isSubmitting}
          onCancel={() => onOpenChange(false)}
        />
      }
    >
      <Form {...form}>
        <form
          id={FORM_ID}
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-5"
        >
          {/* Rejection reason banner (resubmit mode) */}
          {isResubmit && enrollment.rejection_reason && (
            <div className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-4">
              <Warning2
                size="20"
                variant="Bold"
                color="currentColor"
                className="text-destructive shrink-0 mt-0.5"
              />
              <div className="flex flex-col gap-0.5">
                <span className="text-foreground text-sm font-medium">
                  Previous rejection reason
                </span>
                <p className="text-muted-foreground text-sm">
                  {enrollment.rejection_reason}
                </p>
              </div>
            </div>
          )}

          <MediaAttachmentManager
            value={pendingAttachments}
            onChange={setPendingAttachments}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
