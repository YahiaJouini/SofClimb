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

import {
  SubmitCompletionSchema,
  type SubmitCompletionFormValues,
} from "@/schema/training-catalog"
import type { MyEnrollment } from "@/types/collaborator/training-catalog"
import type { BaseDialogProps } from "@/types/dialog"

type Props = BaseDialogProps & {
  enrollment: MyEnrollment
  mode?: "submit" | "resubmit"
  onSubmit: (
    enrollmentId: string,
    attachments: AttachmentCreate[],
  ) => Promise<unknown>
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
  const [pendingAttachments, setPendingAttachments] = React.useState<
    PendingAttachment[]
  >([])
  const { processAttachments } = useAttachmentsUpload()

  React.useEffect(() => {
    if (open) {
      if (enrollment.attachments && enrollment.attachments.length > 0) {
        setPendingAttachments(
          enrollment.attachments.map((att) => ({
            state: "EXISTING" as const,
            data: att,
          })),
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
      isResubmit ? "Re-submitting proof..." : "Submitting proof...",
    )

    try {
      if (pendingAttachments.length === 0) {
        toast.error("At least one media file or link is required.", {
          id: toastId,
        })
        return
      }

      const uploadedAttachments = await processAttachments(pendingAttachments)
      await onSubmit(enrollment.id, uploadedAttachments)
      toast.success("Submission verified and queued.", { id: toastId })
      onOpenChange(false)
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message
      toast.error(message ?? "Submission failed. Check your network.", {
        id: toastId,
      })
    }
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isResubmit ? "Re-submit Proof" : "Submit Proof"}
      description={`Provide completion evidence for "${enrollment.training.title}".`}
      footer={
        <DialogFormActions
          formId={FORM_ID}
          submitText={isResubmit ? "Execute Re-submit" : "Execute Submit"}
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
          className="flex flex-col gap-6 pt-2"
        >
          {isResubmit && enrollment.rejection_reason && (
            <div className="border-destructive bg-secondary/30 flex items-start gap-3 border-l-2 p-3">
              <Warning2
                size="20"
                variant="Outline" color="currentColor"
                className="text-destructive mt-0.5 shrink-0"
              />
              <div className="flex flex-col">
                <span className="text-destructive text-xs font-bold tracking-wider uppercase">
                  Previous Rejection
                </span>
                <p className="text-foreground mt-1 text-sm">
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
