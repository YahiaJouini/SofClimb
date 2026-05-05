import { useEffect, useState, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Book, Building, InfoCircle, Link2, DocumentUpload } from "iconsax-react"

import { Form, FormField } from "@/components/ui/form"
import { Label } from "@/components/ui/label"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { BaseDialog } from "@/components/global/BaseDialog"
import { Checkbox } from "@/components/ui/checkbox"
import DatePickerField from "@/components/global/DatePickerField"
import { Button } from "@/components/ui/button"
import { useUploadMedia } from "@/hooks/mutations/useUploadMutations"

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

  const [showLinkInput, setShowLinkInput] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const uploadMedia = useUploadMedia()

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
          reference_url: defaultValues.reference_url ?? "",
          document_url: defaultValues.document_url ?? "",
        }
      : EDUCATION_INITIAL_VALUES,
  })

  const isCurrent = form.watch("is_current")

  useEffect(() => {
    if (open) form.reset(isUpdate ? defaultValues : EDUCATION_INITIAL_VALUES)
  }, [open, isUpdate, defaultValues, form])

  useEffect(() => {
    if (isCurrent) form.setValue("end_date", "")
  }, [isCurrent, form])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const toastId = toast.loading("Uploading media...")
    try {
      const url = await uploadMedia.mutateAsync(file)
      form.setValue("document_url", url)
      toast.success("Media uploaded successfully!", { id: toastId })
    } catch {
      toast.error("Failed to upload media", { id: toastId })
    }
    if (fileRef.current) fileRef.current.value = ""
  }

  const handleSubmit = async (values: EducationType) => {
    const toastId = toast.loading(
      isUpdate ? "Updating education…" : "Adding education…",
    )
    try {
      const payload = cleanEmptyStrings(values)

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
                    disabled={isCurrent}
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
          <div className="flex flex-col gap-4 mt-2">
            <div className="bg-blue-50/50 text-blue-800 flex items-start gap-3 rounded-lg border border-blue-100 p-3 text-xs leading-relaxed dark:bg-blue-950/20 dark:text-blue-300 dark:border-blue-900/50">
              <InfoCircle size="16" variant="Bold" className="shrink-0 mt-0.5" />
              <p>
                It is strictly forbidden to upload confidential documents/videos in order to display them on the space dedicated to uploading media.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-2 h-9 text-xs"
                onClick={() => setShowLinkInput(!showLinkInput)}
              >
                <Link2 size="16" variant="Outline" />
                Add a link
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-2 h-9 text-xs"
                onClick={() => fileRef.current?.click()}
                disabled={uploadMedia.isPending}
              >
                <DocumentUpload size="16" variant="Outline" />
                {uploadMedia.isPending ? "Uploading..." : "Add a media"}
              </Button>
              <input
                type="file"
                ref={fileRef}
                className="hidden"
                accept="image/*,application/pdf"
                onChange={handleFileUpload}
              />
            </div>

            {showLinkInput && (
              <FormField
                control={form.control}
                name="reference_url"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Reference Link"
                    placeholder="https://"
                    type="url"
                    icon={<Link2 size="18" variant="Outline" color="currentColor" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />
            )}

            {form.watch("document_url") && (
              <div className="flex items-center justify-between bg-muted/30 border border-dashed rounded-lg p-3">
                <span className="text-sm text-muted-foreground truncate max-w-[250px]">
                  {form.watch("document_url")?.split("/").pop()}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive h-7 hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => form.setValue("document_url", "")}
                >
                  Remove media
                </Button>
              </div>
            )}
          </div>
        </form>
      </Form>
    </BaseDialog>
  )
}
