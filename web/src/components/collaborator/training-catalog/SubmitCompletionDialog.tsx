import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { DocumentUpload } from "iconsax-react"
import { Upload } from "lucide-react"

import { BaseDialog } from "@/components/global/BaseDialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"
import Loader from "@/components/svg/Loader"
import apiClient from "@/lib/axios"
import type { ApiResponse } from "@/types/global"
import type { Upload as UploadType } from "@/types/upload"
import type { MyEnrollment } from "@/types/collaborator/training-catalog"
import { SubmitCompletionSchema, type SubmitCompletionFormValues } from "@/schema/training-catalog"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  enrollment: MyEnrollment
  onSubmit: (enrollmentId: string, proofUrl: string) => Promise<unknown>
}

const FORM_ID = "submit-completion-form"

export function SubmitCompletionDialog({
  open,
  onOpenChange,
  enrollment,
  onSubmit,
}: Props) {
  const form = useForm<SubmitCompletionFormValues>({
    resolver: zodResolver(SubmitCompletionSchema),
    defaultValues: {
      file: undefined,
    },
  })

  const handleSubmit = async (values: SubmitCompletionFormValues) => {
    const file = values.file
    if (!file) {
      toast.error("Please select a certificate file.")
      return
    }

    const toastId = toast.loading("Uploading certificate…")

    try {
      // Step 1: Upload the file
      const formData = new FormData()
      formData.append("file", file)
      const uploadRes = await apiClient.post<ApiResponse<UploadType>>(
        "/upload/",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      )
      const uploadedUrl = uploadRes.data.data.url

      // Step 2: Submit the enrollment with proof URL
      await onSubmit(enrollment.id, uploadedUrl)

      toast.success("Certificate submitted for verification!", { id: toastId })
      onOpenChange(false)
      form.reset()
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ?? "Failed to submit certificate.",
        { id: toastId },
      )
    }
  }

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      form.reset()
    }
    onOpenChange(isOpen)
  }

  const fileValue = form.watch("file")
  const submitting = form.formState.isSubmitting

  return (
    <BaseDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Submit Training Completion"
      description={`Upload your certificate for "${enrollment.training.title}" to request skill verification.`}
      footer={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={submitting}
            type="button"
          >
            Cancel
          </Button>
          <Button
            disabled={submitting || !fileValue}
            className="min-w-32"
            type="submit"
            form={FORM_ID}
          >
            {submitting ? (
              <Loader />
            ) : (
              <>
                <DocumentUpload
                  size="16"
                  variant="Outline"
                  color="currentColor"
                  className="mr-1.5"
                />
                Submit for Verification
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
          {/* Training summary */}
          <div className="flex flex-col gap-1 rounded-lg border border-border p-4">
            <h4 className="text-foreground text-sm font-semibold">
              {enrollment.training.title}
            </h4>
            {enrollment.training.description && (
              <p className="text-muted-foreground line-clamp-2 text-xs">
                {enrollment.training.description}
              </p>
            )}
          </div>

          {/* File upload */}
          <FormField
            control={form.control}
            name="file"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
                <Label htmlFor="cert-file" className="text-foreground font-medium text-sm">
                  Certificate File (PDF, JPG, PNG — max 5MB) <span className="text-destructive">*</span>
                </Label>
                <FormControl>
                  <>
                    <label
                      htmlFor="cert-file"
                      className="border-input bg-secondary hover:bg-muted flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 transition-colors"
                    >
                      <Upload className="text-muted-foreground h-8 w-8" />
                      <span className="text-muted-foreground text-sm">
                        {fileValue ? fileValue.name : "Click to select a file"}
                      </span>
                      {fileValue && (
                        <span className="text-muted-foreground text-xs">
                          {(fileValue.size / 1024).toFixed(1)} KB
                        </span>
                      )}
                    </label>
                    <input
                      id="cert-file"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) => {
                        const selected = e.target.files?.[0]
                        if (selected) {
                          field.onChange(selected)
                        }
                      }}
                    />
                  </>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Skills that will be granted */}
          {enrollment.training.skills.length > 0 && (
            <div className="bg-muted/30 flex flex-col gap-2 rounded-lg border border-dashed border-border p-3">
              <span className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">
                Skills to be granted upon approval
              </span>
              <div className="flex flex-wrap gap-1.5">
                {enrollment.training.skills.map((s) => (
                  <span
                    key={s.skill_id}
                    className="bg-primary/10 text-primary rounded-md px-2 py-0.5 text-xs font-medium"
                  >
                    {s.skill_name} — Lv.{s.proficiency_granted}
                  </span>
                ))}
              </div>
            </div>
          )}
        </form>
      </Form>
    </BaseDialog>
  )
}
