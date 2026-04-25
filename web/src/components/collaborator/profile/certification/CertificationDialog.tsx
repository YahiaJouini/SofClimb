import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Award, Building2, Globe, FileText } from "lucide-react"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"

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
import { FormSectionDivider } from "@/components/global/FormSectionDivider"

type CreateMode = {
  mode: "create"
  onCreate: (data: CreateCertification) => Promise<Certification>
  onUpdate?: never
  defaultValues?: undefined
}

type UpdateMode = {
  mode: "update"
  onUpdate: (data: UpdateCertification) => Promise<Certification>
  onCreate?: never
  defaultValues: Certification
}

type CertificationDialogProps = (CreateMode | UpdateMode) & {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CertificationDialog(props: CertificationDialogProps) {
  const { open, onOpenChange, mode, defaultValues } = props
  const isUpdate = mode === "update"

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
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex max-h-full flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-x-hidden overflow-y-auto pr-2 pb-2">
            <div className="flex flex-col gap-4">
              {/* Title */}
              <FormField
                control={form.control}
                name="title"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    label="Title"
                    placeholder="e.g. AWS Solutions Architect"
                    icon={<Award className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              {/* Issuer */}
              <FormField
                control={form.control}
                name="issuer"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    label="Issuer"
                    placeholder="e.g. Amazon Web Services"
                    icon={<Building2 className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormSectionDivider title="Duration & Links" />

              {/* Issue date / Expiration date */}
              <div className="grid grid-cols-2 gap-4">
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

              {/* Credential URL */}
              <FormField
                control={form.control}
                name="credential_url"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Credential URL"
                    placeholder="https://credential.example.com"
                    type="text"
                    icon={<Globe className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              {/* Document URL */}
              <FormField
                control={form.control}
                name="document_url"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Document URL"
                    placeholder="https://document.example.com"
                    type="text"
                    icon={<FileText className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />
            </div>
          </div>

          <DialogFormActions
            submitText={isUpdate ? "Save Changes" : "Add Certification"}
            disabled={form.formState.isSubmitting}
            loading={form.formState.isSubmitting}
            onCancel={() => onOpenChange(false)}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
