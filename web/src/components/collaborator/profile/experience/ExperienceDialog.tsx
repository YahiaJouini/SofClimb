import { useEffect, useState, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Briefcase, Building, Global, Location, InfoCircle, Link2, DocumentUpload } from "iconsax-react"

import { Form, FormField } from "@/components/ui/form"
import { Label } from "@/components/ui/label"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { BaseDialog } from "@/components/global/BaseDialog"
import { Checkbox } from "@/components/ui/checkbox"
import DatePickerField from "@/components/global/DatePickerField"
import { Button } from "@/components/ui/button"

import {
  ExperienceSchema,
  type ExperienceType,
  INITIAL_VALUES,
} from "@/schema/experience"
import { cleanEmptyStrings } from "@/lib/helpers"
import type {
  CreateExperience,
  Experience,
  UpdateExperience,
} from "@/types/collaborator"
import type { ActionDialogProps } from "@/types/dialog"
import { useUploadMedia } from "@/hooks/mutations/useUploadMutations"

const FORM_ID = "experience-form"

export function ExperienceDialog(
  props: ActionDialogProps<CreateExperience, UpdateExperience, Experience>,
) {
  const { open, onOpenChange, mode, defaultValues } = props
  const isUpdate = mode === "update"

  const [showLinkInput, setShowLinkInput] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const uploadMedia = useUploadMedia()

  const form = useForm<ExperienceType>({
    mode: "onSubmit",
    resolver: zodResolver(ExperienceSchema),
    defaultValues: isUpdate
      ? {
          role: defaultValues.role,
          company: defaultValues.company,
          start_date: defaultValues.start_date,
          end_date: defaultValues.end_date ?? "",
          is_current: defaultValues.is_current ?? false,
          description: defaultValues.description ?? "",
          company_address: defaultValues.company_address ?? "",
          company_website: defaultValues.company_website ?? "",
        }
      : INITIAL_VALUES,
  })

  const isCurrent = form.watch("is_current")

  useEffect(() => {
    if (open) form.reset(isUpdate ? defaultValues : INITIAL_VALUES)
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

  const handleSubmit = async (values: ExperienceType) => {
    const toastId = toast.loading(
      isUpdate ? "Updating experience…" : "Adding experience…",
    )
    try {
      const payload = cleanEmptyStrings(values)

      if (props.mode === "update") {
        await props.onUpdate(payload)
      } else {
        await props.onCreate(payload)
      }

      toast.success(isUpdate ? "Experience updated!" : "Experience added!", {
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
      title={isUpdate ? "Update Experience" : "Add Experience"}
      description="Fill in your work experience details to improve your internal mobility profile."
      footer={
        <DialogFormActions
          formId={FORM_ID}
          submitText={isUpdate ? "Save Changes" : "Add Experience"}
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
            toast.error("Please verify the highlighted fields.")
          })}
          className="flex flex-col gap-3"
        >
          {/* Core Info Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="role"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  label="Role"
                  placeholder="e.g. Frontend Engineer"
                  icon={
                    <Briefcase
                      size="18"
                      variant="Outline"
                      color="currentColor"
                    />
                  }
                  hasError={!!fieldState.error}
                />
              )}
            />
            <FormField
              control={form.control}
              name="company"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  label="Company"
                  placeholder="e.g. Orange Group"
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
                    id="is_current"
                    checked={!!field.value}
                    onCheckedChange={field.onChange}
                  />
                  <Label
                    htmlFor="is_current"
                    className="cursor-pointer text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    I currently work in this role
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
                isTextArea
                placeholder="Briefly describe your key responsibilities and achievements..."
                hasError={!!fieldState.error}
              />
            )}
          />

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="company_address"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  value={field.value ?? ""}
                  label="Location"
                  placeholder="e.g. Tunis, Tunisia"
                  icon={
                    <Location
                      size="18"
                      variant="Outline"
                      color="currentColor"
                    />
                  }
                  hasError={!!fieldState.error}
                />
              )}
            />
            <FormField
              control={form.control}
              name="company_website"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  value={field.value ?? ""}
                  label="Company Website"
                  placeholder="https://"
                  type="url"
                  icon={
                    <Global size="18" variant="Outline" color="currentColor" />
                  }
                  hasError={!!fieldState.error}
                />
              )}
            />
          </div>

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
