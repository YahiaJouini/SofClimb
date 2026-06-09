import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Book, Building, InfoCircle } from "iconsax-react"

import { Form, FormField } from "@/components/ui/form"
import { Label } from "@/components/ui/label"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { BaseDialog } from "@/components/global/BaseDialog"
import { Checkbox } from "@/components/ui/checkbox"
import DatePickerField from "@/components/global/DatePickerField"
import MediaAttachmentManager from "@/components/global/MediaAttachmentManager"
import { useAttachmentsUpload } from "@/hooks/useAttachmentsUpload"
import type { PendingAttachment } from "@/types/attachment"

import {
  EducationSchema,
  type EducationType,
  EDUCATION_INITIAL_VALUES,
} from "@/schema/education"
import { cleanEmptyStrings } from "@/lib/helpers"
import type {
  CreateEducation,
  Education,
  UpdateEducation,
} from "@/types/collaborator"
import type { ActionDialogProps } from "@/types/dialog"

const FORMID = "education-form"

export function EducationDialog(
  props: ActionDialogProps<CreateEducation, UpdateEducation, Education>,
) {
  const { open, onOpenChange, mode, defaultValues } = props
  const isUpdate = mode === "update"

  const [pendingAttachments, setPendingAttachments] = useState<
    PendingAttachment[]
  >([])
  const { processAttachments } = useAttachmentsUpload()

  const form = useForm<EducationType>({
    mode: "onSubmit",
    resolver: zodResolver(EducationSchema),
    defaultValues: isUpdate
      ? {
          degree: defaultValues.degree,
          institution: defaultValues.institution,
          start_date: defaultValues.start_date,
          end_date: defaultValues.end_date ?? "",
          is_current: defaultValues.is_current ?? false,
          description: defaultValues.description ?? "",
        }
      : EDUCATION_INITIAL_VALUES,
  })

  const isCurrent = form.watch("is_current")

  useEffect(() => {
    if (open) {
      form.reset(isUpdate ? defaultValues : EDUCATION_INITIAL_VALUES)
      if (isUpdate && defaultValues.attachments) {
        setPendingAttachments(
          defaultValues.attachments.map((att) => ({
            state: "EXISTING",
            data: att,
          })),
        )
      } else {
        setPendingAttachments([])
      }
    }
  }, [open, isUpdate, defaultValues, form])

  useEffect(() => {
    if (isCurrent) form.setValue("end_date", "")
  }, [isCurrent, form])

  const handleSubmit = async (values: EducationType) => {
    const toastId = toast.loading(
      isUpdate ? "Updating education…" : "Adding education…",
    )
    try {
      // Process attachments first (uploads new files, maps existing/links)
      const uploadedAttachments = await processAttachments(pendingAttachments)

      const payload = {
        ...cleanEmptyStrings(values),
        attachments: uploadedAttachments,
      }

      if (props.mode === "update") {
        await props.onUpdate(payload)
      } else {
        await props.onCreate(payload)
      }

      toast.success(isUpdate ? "Education updated!" : "Education added!", {
        id: toastId,
      })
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
      title={isUpdate ? "Update Education" : "Add Education"}
      description="Fill in your educational background to strengthen your profile."
      footer={
        <DialogFormActions
          formId={FORMID}
          submitText={isUpdate ? "Save Changes" : "Add Education"}
          disabled={form.formState.isSubmitting}
          loading={form.formState.isSubmitting}
          onCancel={() => onOpenChange(false)}
        />
      }
    >
      <Form {...form}>
        <form
          id={FORMID}
          onSubmit={form.handleSubmit(handleSubmit, () => {
            toast.error("Please verify the highlighted fields.")
          })}
          className="flex flex-col gap-6"
        >
          {/* Core Info Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="degree"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  label="Degree"
                  placeholder="e.g. B.Sc. Computer Science"
                  icon={
                    <Book size="18" variant="Outline" color="currentColor" />
                  }
                  hasError={!!fieldState.error}
                />
              )}
            />

            <FormField
              control={form.control}
              name="institution"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  label="Institution"
                  placeholder="e.g. MIT"
                  icon={
                    <Building
                      size="18"
                      variant="Outline"
                      color="currentColor"
                    />
                  }
                  hasError={!!fieldState.error}
                />
              )}
            />
          </div>

          {/* Dates & Toggle */}
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="start_date"
                render={({ field, fieldState }) => (
                  <DatePickerField
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    label="Start Date"
                    hasError={!!fieldState.error}
                  />
                )}
              />
              <FormField
                control={form.control}
                name="end_date"
                render={({ field, fieldState }) => (
                  <DatePickerField
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    label="End Date"
                    hasError={!!fieldState.error}
                    disabled={!!isCurrent}
                    disabledDates={(date) => {
                      const start = form.getValues("start_date")
                      return start ? date < new Date(start) : false
                    }}
                  />
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="is_current"
              render={({ field }) => (
                <div className="flex items-center gap-2 px-1">
                  <Checkbox
                    id="edu_is_current"
                    checked={!!field.value}
                    onCheckedChange={field.onChange}
                  />
                  <Label
                    htmlFor="edu_is_current"
                    className="cursor-pointer text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    I currently study here
                  </Label>
                </div>
              )}
            />
          </div>

          {/* Description */}
          <FormField
            control={form.control}
            name="description"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                value={field.value ?? ""}
                label="Description"
                placeholder="Briefly describe your studies, thesis, or achievements..."
                isTextArea
                hasError={!!fieldState.error}
              />
            )}
          />
          {/* Media & Links section */}
          <div className="mt-2 flex flex-col gap-4">
            <div className="flex items-start gap-3 rounded-lg border border-blue-100 bg-blue-50/50 p-3 text-xs leading-relaxed text-blue-800 dark:border-blue-900/50 dark:bg-blue-950/20 dark:text-blue-300">
              <InfoCircle
                size="16"
                variant="Bold"
                color="currentColor"
                className="mt-0.5 shrink-0"
              />
              <p>
                It is strictly forbidden to upload confidential documents/videos
                in order to display them on the space dedicated to uploading
                media.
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
