import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { GraduationCap, Building2 } from "lucide-react"

import { Form, FormField } from "@/components/ui/form"
import { Label } from "@/components/ui/label"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"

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
import { BaseDialog } from "@/components/global/BaseDialog"
import { Checkbox } from "@/components/ui/checkbox"
import DatePickerField from "@/components/global/DatePickerField"
import { FormSectionDivider } from "@/components/global/FormSectionDivider"

type CreateMode = {
  mode: "create"
  onCreate: (data: CreateEducation) => Promise<Education>
  onUpdate?: never
  defaultValues?: undefined
}

type UpdateMode = {
  mode: "update"
  onUpdate: (data: UpdateEducation) => Promise<Education>
  onCreate?: never
  defaultValues: Education
}

type EducationDialogProps = (CreateMode | UpdateMode) & {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EducationDialog(props: EducationDialogProps) {
  const { open, onOpenChange, mode, defaultValues } = props
  const isUpdate = mode === "update"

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
    if (open) form.reset(isUpdate ? defaultValues : EDUCATION_INITIAL_VALUES)
  }, [open])

  useEffect(() => {
    if (isCurrent) form.setValue("end_date", "")
  }, [isCurrent])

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
      description={
        isUpdate
          ? "Edit the details of your education."
          : "Fill in your education details."
      }
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex max-h-full flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-x-hidden overflow-y-auto pr-2 pb-2">
            <div className="flex flex-col gap-4">
              {/* Degree */}
              <FormField
                control={form.control}
                name="degree"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    label="Degree"
                    placeholder="e.g. Bachelor of Computer Science"
                    icon={<GraduationCap className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              {/* Institution */}
              <FormField
                control={form.control}
                name="institution"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    label="Institution"
                    placeholder="e.g. MIT"
                    icon={<Building2 className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormSectionDivider title="Duration" />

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
                      id="edu_is_current"
                      checked={!!field.value}
                      onCheckedChange={field.onChange}
                    />
                    <Label
                      htmlFor="edu_is_current"
                      className="cursor-pointer text-sm"
                    >
                      I currently study here
                    </Label>
                  </div>
                )}
              />

              <FormSectionDivider title="Details" />

              {/* Description */}
              <FormField
                control={form.control}
                name="description"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Description"
                    placeholder="Briefly describe your studies…"
                    hasError={!!fieldState.error}
                  />
                )}
              />
            </div>
          </div>

          <DialogFormActions
            submitText={isUpdate ? "Save Changes" : "Add Education"}
            disabled={form.formState.isSubmitting}
            loading={form.formState.isSubmitting}
            onCancel={() => onOpenChange(false)}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
