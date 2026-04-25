import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Briefcase, Building2, Globe, MapPin } from "lucide-react"

import { Form, FormField } from "@/components/ui/form"
import { Label } from "@/components/ui/label"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"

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
import { BaseDialog } from "@/components/global/BaseDialog"
import { Checkbox } from "@/components/ui/checkbox"
import DatePickerField from "@/components/global/DatePickerField"
import { FormSectionDivider } from "@/components/global/FormSectionDivider"

type CreateMode = {
  mode: "create"
  onCreate: (data: CreateExperience) => Promise<Experience>
  onUpdate?: never
  defaultValues?: undefined
}

type UpdateMode = {
  mode: "update"
  onUpdate: (data: UpdateExperience) => Promise<Experience>
  onCreate?: never
  defaultValues: Experience
}

type ExperienceDialogProps = (CreateMode | UpdateMode) & {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ExperienceDialog(props: ExperienceDialogProps) {
  const { open, onOpenChange, mode, defaultValues } = props
  const isUpdate = mode === "update"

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
  }, [open])

  useEffect(() => {
    if (isCurrent) form.setValue("end_date", "")
  }, [isCurrent])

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
      description={
        isUpdate
          ? "Edit the details of your work experience."
          : "Fill in your work experience details."
      }
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex max-h-full flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-x-hidden overflow-y-auto pr-2 pb-2">
            <div className="flex flex-col gap-4">
              {/* Role */}
              <FormField
                control={form.control}
                name="role"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    label="Role"
                    placeholder="e.g. Frontend Engineer"
                    icon={<Briefcase className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              {/* Company */}
              <FormField
                control={form.control}
                name="company"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    label="Company"
                    placeholder="e.g. Acme Corp"
                    icon={<Building2 className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormSectionDivider title="Duration & Description" />

              {/* Start date / End date */}
              <div className="grid grid-cols-2 gap-4">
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
                      disabled={!!form.watch("is_current")}
                      disabledDates={(date) => {
                        const start = form.getValues("start_date")
                        return start ? date < new Date(start) : false
                      }}
                    />
                  )}
                />
              </div>

              {/* Is current */}
              <FormField
                control={form.control}
                name="is_current"
                render={({ field }) => (
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="is_current"
                      checked={!!field.value}
                      onCheckedChange={field.onChange}
                    />
                    <Label
                      htmlFor="is_current"
                      className="cursor-pointer text-sm"
                    >
                      I currently work here
                    </Label>
                  </div>
                )}
              />

              {/* Description */}
              <FormField
                control={form.control}
                name="description"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Description"
                    placeholder="Briefly describe your responsibilities…"
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormSectionDivider title="Additional Details" />

              {/* Company address */}
              <FormField
                control={form.control}
                name="company_address"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Company Address"
                    placeholder="e.g. San Francisco, CA"
                    icon={<MapPin className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              {/* Company website */}
              <FormField
                control={form.control}
                name="company_website"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Company Website"
                    placeholder="https://company.com"
                    type="text"
                    icon={<Globe className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />
            </div>
          </div>

          <DialogFormActions
            submitText={isUpdate ? "Save Changes" : "Add Experience"}
            disabled={form.formState.isSubmitting}
            loading={form.formState.isSubmitting}
            onCancel={() => onOpenChange(false)}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
