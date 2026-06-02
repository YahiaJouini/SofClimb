import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Award, Building, InfoCircle } from "iconsax-react"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import MediaAttachmentManager from "@/components/global/MediaAttachmentManager"
import { useAttachmentsUpload } from "@/hooks/useAttachmentsUpload"
import type { PendingAttachment } from "@/types/attachment"

import {
  CertificationSchema,
  type CertificationType,
  CERTIFICATION_INITIAL_VALUES,
} from "@/schema/certification"
import { cleanEmptyStrings } from "@/lib/helpers"
import type {
  CreateCertification,
  Certification,
  UpdateCertification,
} from "@/types/collaborator"
import { BaseDialog } from "@/components/global/BaseDialog"
import DatePickerField from "@/components/global/DatePickerField"
import type { ActionDialogProps } from "@/types/dialog"

const FORM_ID = "certification-form"

export function CertificationDialog(
  props: ActionDialogProps<
    CreateCertification,
    UpdateCertification,
    Certification
  >,
) {
  const { open, onOpenChange, mode, defaultValues } = props
  const isUpdate = mode === "update"

  const [pendingAttachments, setPendingAttachments] = useState<PendingAttachment[]>([])
  const { processAttachments } = useAttachmentsUpload()

  const form = useForm<CertificationType>({
    mode: "onSubmit",
    resolver: zodResolver(CertificationSchema),
    defaultValues: isUpdate
      ? {
          title: defaultValues.title,
          issuer: defaultValues.issuer,
          issue_date: defaultValues.issue_date,
          expiration_date: defaultValues.expiration_date ?? "",
        }
      : CERTIFICATION_INITIAL_VALUES,
  })

  useEffect(() => {
    if (open) {
      form.reset(
        isUpdate
          ? {
              title: defaultValues.title,
              issuer: defaultValues.issuer,
              issue_date: defaultValues.issue_date,
              expiration_date: defaultValues.expiration_date ?? undefined,
            }
          : CERTIFICATION_INITIAL_VALUES,
      )
      if (isUpdate && defaultValues.attachments) {
        setPendingAttachments(
          defaultValues.attachments.map((att) => ({ state: "EXISTING", data: att }))
        )
      } else {
        setPendingAttachments([])
      }
    }
  }, [open, isUpdate, defaultValues, form])


  const handleSubmit = async (values: CertificationType) => {
    const toastId = toast.loading(
      isUpdate ? "Updating certification…" : "Adding certification…",
    )
    try {
      const uploadedAttachments = await processAttachments(pendingAttachments)
      const cleaned = cleanEmptyStrings(values)
      const payload = {
        ...cleaned,
        expiration_date: values.expiration_date || null,
        attachments: uploadedAttachments,
      }

      if (props.mode === "update") {
        await props.onUpdate(payload)
      } else {
        await props.onCreate(payload)
      }

      toast.success(
        isUpdate ? "Certification updated!" : "Certification added!",
        { id: toastId },
      )
      onOpenChange(false)
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Something went wrong.", {
        id: toastId,
        duration: 6000,
      })
    }
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isUpdate ? "Update Certification" : "Add Certification"}
      description={
        isUpdate
          ? "Edit the details of your certification."
          : "Fill in your certification details."
      }
      footer={
        <DialogFormActions
          formId={FORM_ID}
          submitText={isUpdate ? "Save Changes" : "Add Certification"}
          disabled={form.formState.isSubmitting}
          loading={form.formState.isSubmitting}
          onCancel={() => onOpenChange(false)}
        />
      }
    >
      <Form {...form}>
        <form
          id={FORM_ID}
          onSubmit={form.handleSubmit(handleSubmit, () => {
            toast.error("Please fill the form correctly", {})
          })}
          className="flex flex-col gap-6"
        >
          {/* Core Info Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="title"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  label="Title"
                  placeholder="e.g. AWS Solutions Architect"
                  icon={<Award size="18" variant="Outline" color="currentColor" />}
                  hasError={!!fieldState.error}
                />
              )}
            />

            <FormField
              control={form.control}
              name="issuer"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  label="Issuer"
                  placeholder="e.g. Amazon Web Services"
                  icon={<Building size="18" variant="Outline" color="currentColor" />}
                  hasError={!!fieldState.error}
                />
              )}
            />
          </div>

          {/* Issue date / Expiration date */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="issue_date"
              render={({ field, fieldState }) => (
                <DatePickerField
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  label="Issue Date"
                  hasError={!!fieldState.error}
                />
              )}
            />
            <FormField
              control={form.control}
              name="expiration_date"
              render={({ field, fieldState }) => (
                <DatePickerField
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  label="Expiration Date"
                  hasError={!!fieldState.error}
                  clearable
                  disabledDates={(date) => {
                    const issue = form.getValues("issue_date")
                    return issue ? date < new Date(issue) : false
                  }}
                />
              )}
            />
          </div>

          {/* Media & Links section */}
          <div className="flex flex-col gap-4 mt-2">
            <div className="bg-blue-50/50 text-blue-800 flex items-start gap-3 rounded-lg border border-blue-100 p-3 text-xs leading-relaxed dark:bg-blue-950/20 dark:text-blue-300 dark:border-blue-900/50">
              <InfoCircle size="16" variant="Bold" color="currentColor" className="shrink-0 mt-0.5" />
              <p>
                It is strictly forbidden to upload confidential documents/videos in order to display them on the space dedicated to uploading media.
              </p>
            </div>

            <MediaAttachmentManager
              value={pendingAttachments}
              onChange={setPendingAttachments}
            />
          </div>
        </form>
      </Form>
    </BaseDialog>
  )
}
