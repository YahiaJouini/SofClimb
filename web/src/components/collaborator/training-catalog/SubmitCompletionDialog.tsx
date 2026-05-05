import React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { DocumentUpload, Warning2, RefreshCircle } from "iconsax-react"

import { BaseDialog } from "@/components/global/BaseDialog"
import { MediaViewer } from "@/components/global/MediaViewer"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

import { SubmitCompletionSchema, type SubmitCompletionFormValues } from "@/schema/training-catalog"
import type { MyEnrollment } from "@/types/collaborator/training-catalog"
import type { BaseDialogProps } from "@/types/dialog"

type Props = BaseDialogProps & {
  enrollment: MyEnrollment
  mode?: "submit" | "resubmit"
  onSubmit: (enrollmentId: string, proofUrl: string) => Promise<unknown>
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
  const [viewingCertUrl, setViewingCertUrl] = React.useState<string | null>(null)

  const form = useForm<SubmitCompletionFormValues>({
    resolver: zodResolver(SubmitCompletionSchema),
    defaultValues: {
      file: undefined,
    },
  })

  const handleSubmit = async (values: SubmitCompletionFormValues) => {
    const toastId = toast.loading(
      isResubmit ? "Re-submitting certificate…" : "Submitting certificate…",
    )

    try {
      // TODO: Replace with actual file upload logic
      const mockUrl = `/files/certificates/${Date.now()}_${(values.file as File).name}`
      await onSubmit(enrollment.id, mockUrl)
      toast.success(
        isResubmit
          ? "Certificate re-submitted for verification!"
          : "Certificate submitted for verification!",
        { id: toastId },
      )
      onOpenChange(false)
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Submission failed.", {
        id: toastId,
      })
    }
  }

  return (
    <>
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
          onSubmit={form.handleSubmit(handleSubmit as any, () => {
            toast.error("Please select a valid certificate file")
          })}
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

          {/* Current File Display */}
          {isResubmit && enrollment.proof_artifact_url && (
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div className="flex items-center gap-2">
                <DocumentUpload size="18" variant="Outline" color="currentColor" className="text-primary" />
                <div className="flex flex-col">
                  <span className="text-foreground text-sm font-medium">Current Certificate</span>
                  <span className="text-muted-foreground text-xs line-clamp-1">
                    {enrollment.proof_artifact_url.split("/").pop()}
                  </span>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                type="button"
                className="h-7 text-xs px-2"
                onClick={() => setViewingCertUrl(enrollment.proof_artifact_url)}
              >
                View
              </Button>
            </div>
          )}

          {/* File upload */}
          <FormField
            control={form.control as any}
            name="file"
            render={({ field, fieldState }) => (
              <FormItem className="flex flex-col gap-1.5 space-y-0">
                <FormLabel className="text-foreground text-sm font-medium">
                  Certificate File
                </FormLabel>
                <div
                  className={`flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-8 transition-colors ${
                    fieldState.error
                      ? "border-destructive/50 bg-destructive/5"
                      : "border-border bg-secondary/50 hover:border-primary/30"
                  }`}
                >
                  {isResubmit ? (
                    <RefreshCircle
                      size="32"
                      variant="Outline"
                      color="currentColor"
                      className="text-muted-foreground"
                    />
                  ) : (
                    <DocumentUpload
                      size="32"
                      variant="Outline"
                      color="currentColor"
                      className="text-muted-foreground"
                    />
                  )}
                  <div className="text-center">
                    <label
                      htmlFor="cert-file"
                      className="text-primary cursor-pointer text-sm font-medium hover:underline"
                    >
                      Choose a file
                    </label>
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      PDF, JPG, or PNG — max 5 MB
                    </p>
                  </div>
                  <input
                    id="cert-file"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) field.onChange(f)
                    }}
                  />
                  {field.value instanceof File && (
                    <div className="bg-muted flex items-center gap-2 rounded-md px-3 py-1.5">
                      <DocumentUpload
                        size="14"
                        variant="Outline"
                        color="currentColor"
                        className="text-primary"
                      />
                      <span className="text-foreground text-xs font-medium">
                        {field.value.name}
                      </span>
                    </div>
                  )}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </form>
      </Form>
    </BaseDialog>

    {viewingCertUrl && (
      <MediaViewer
        open={true}
        onOpenChange={(open) => !open && setViewingCertUrl(null)}
        url={viewingCertUrl}
        title="Current Certificate"
      />
    )}
    </>
  )
}
