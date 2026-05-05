import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { TickCircle, CloseCircle, Eye } from "iconsax-react"

import { BaseDialog } from "@/components/global/BaseDialog"
import { MediaViewer } from "@/components/global/MediaViewer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Form,
  FormField,
} from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import Loader from "@/components/svg/Loader"
import {
  PROFICIENCY_LEVELS,
  TRAINING_TYPE_LABELS,
} from "@/config/constants"
import { VerificationReviewSchema, type VerificationReviewFormValues } from "@/schema/training-catalog"
import type { EnrollmentOut } from "@/types/hr/training-catalog"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  enrollment: EnrollmentOut
  mode: "approve" | "reject"
  onSubmit: (
    enrollmentId: string,
    payload: { action: "APPROVE" | "REJECT"; rejection_reason?: string },
  ) => Promise<unknown>
}

const FORM_ID = "verification-review-form"

export function VerificationReviewDialog({
  open,
  onOpenChange,
  enrollment,
  mode,
  onSubmit,
}: Props) {
  const collaboratorName = [
    enrollment.collaborator.first_name,
    enrollment.collaborator.last_name,
  ]
    .filter(Boolean)
    .join(" ")

  const [viewingCert, setViewingCert] = useState(false)

  const form = useForm<VerificationReviewFormValues>({
    resolver: zodResolver(VerificationReviewSchema),
    defaultValues: {
      action: mode === "approve" ? "APPROVE" : "REJECT",
      rejection_reason: "",
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        action: mode === "approve" ? "APPROVE" : "REJECT",
        rejection_reason: "",
      })
    }
  }, [open, mode, form])

  const handleSubmit = async (values: VerificationReviewFormValues) => {
    const toastId = toast.loading(
      mode === "approve" ? "Approving enrollment…" : "Rejecting enrollment…",
    )

    try {
      await onSubmit(enrollment.id, {
        action: values.action,
        rejection_reason: values.action === "REJECT" ? values.rejection_reason : undefined,
      })
      toast.success(
        mode === "approve"
          ? "Enrollment approved! Skills have been granted."
          : "Enrollment rejected.",
        { id: toastId },
      )
      onOpenChange(false)
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Operation failed.", {
        id: toastId,
      })
    }
  }

  const submitting = form.formState.isSubmitting

  return (
    <>
      <BaseDialog
        open={open}
        onOpenChange={onOpenChange}
        title={mode === "approve" ? "Approve Enrollment" : "Reject Enrollment"}
        description={`Review ${collaboratorName}'s training completion.`}
        footer={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
              type="button"
            >
              Cancel
            </Button>
            <Button
              variant={mode === "approve" ? "default" : "destructive"}
              disabled={submitting}
              className="min-w-28"
              type="submit"
              form={FORM_ID}
            >
              {submitting ? (
                <Loader />
              ) : mode === "approve" ? (
                <>
                  <TickCircle
                    size="16"
                    variant="Bold"
                    color="currentColor"
                    className="mr-1.5"
                  />
                  Approve & Grant Skills
                </>
              ) : (
                <>
                  <CloseCircle
                    size="16"
                    variant="Bold"
                    color="currentColor"
                    className="mr-1.5"
                  />
                  Reject
                </>
              )}
            </Button>
          </div>
        }
      >
        <Form {...form}>
          <form
            id={FORM_ID}
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex flex-col gap-5"
          >
            {/* Training info */}
            <div className="flex flex-col gap-2 rounded-lg border border-border p-4">
              <h4 className="text-foreground text-sm font-semibold">
                {enrollment.training.title}
              </h4>
              <Badge variant="outline" className="w-fit text-xs">
                {TRAINING_TYPE_LABELS[enrollment.training.training_type]}
              </Badge>
            </div>

            {/* Certificate link */}
            {enrollment.proof_artifact_url && (
              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div className="flex items-center gap-3">
                  <Eye
                    size="20"
                    variant="Outline"
                    color="currentColor"
                    className="text-primary"
                  />
                  <div className="flex flex-col">
                    <span className="text-foreground text-sm font-medium">
                      Certificate
                    </span>
                    <span className="text-muted-foreground text-xs">
                      View the submitted certificate document
                    </span>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1.5 text-xs"
                  type="button"
                  onClick={() => setViewingCert(true)}
                >
                  <Eye size="14" variant="Outline" color="currentColor" />
                  View
                </Button>
              </div>
            )}

            {/* Skills to be granted */}
            {mode === "approve" && enrollment.skills_granted.length > 0 && (
              <div className="flex flex-col gap-2">
                <Label className="text-foreground font-medium text-sm">Skills that will be granted (Max Rule applies)</Label>
                <div className="flex flex-col gap-1.5 rounded-lg border border-dashed border-border p-3">
                  {enrollment.skills_granted.map((s) => (
                    <div
                      key={s.skill_id}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-foreground font-medium">
                        {s.skill_name}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        {PROFICIENCY_LEVELS[s.proficiency_granted] ??
                          `Lv.${s.proficiency_granted}`}
                      </Badge>
                    </div>
                  ))}
                </div>
                <p className="text-muted-foreground text-xs">
                  Skills will only be upgraded if the granted level exceeds the
                  collaborator's current proficiency.
                </p>
              </div>
            )}

            {/* Rejection reason */}
            {mode === "reject" && (
              <FormField
                control={form.control}
                name="rejection_reason"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Reason for Rejection *"
                    placeholder="Explain why this submission is being rejected..."
                    isTextArea
                    rows={3}
                    hasError={!!fieldState.error}
                  />
                )}
              />
            )}
          </form>
        </Form>
      </BaseDialog>

      {enrollment.proof_artifact_url && (
        <MediaViewer
          open={viewingCert}
          onOpenChange={setViewingCert}
          url={enrollment.proof_artifact_url}
          title={`Certificate — ${enrollment.training.title}`}
        />
      )}
    </>
  )
}
