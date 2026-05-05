import { useEffect, useState, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Award, Building, InfoCircle, Link2, DocumentUpload } from "iconsax-react"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { Button } from "@/components/ui/button"
import { useUploadMedia } from "@/hooks/mutations/useUploadMutations"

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

  const [showLinkInput, setShowLinkInput] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const uploadMedia = useUploadMedia()

  const form = useForm<CertificationType>({
    mode: "onSubmit",
    resolver: zodResolver(CertificationSchema),
    defaultValues: isUpdate
      ? {
          title: defaultValues.title,
          issuer: defaultValues.issuer,
          issue_date: defaultValues.issue_date,
          expiration_date: defaultValues.expiration_date ?? "",
          credential_url: defaultValues.credential_url ?? "",
          document_url: defaultValues.document_url ?? "",
        }
      : CERTIFICATION_INITIAL_VALUES,
  })

  useEffect(() => {
    if (open)
      form.reset(isUpdate ? defaultValues : CERTIFICATION_INITIAL_VALUES)
  }, [open])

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

  const handleSubmit = async (values: CertificationType) => {
    const toastId = toast.loading(
      isUpdate ? "Updating certification…" : "Adding certification…",
    )
    try {
      const payload = cleanEmptyStrings(values)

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
                name="credential_url"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Credential Link"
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
