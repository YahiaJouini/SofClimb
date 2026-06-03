import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Briefcase } from "iconsax-react"

import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import InputField from "@/components/global/InputField"
import DatePickerField from "@/components/global/DatePickerField"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { cleanEmptyStrings } from "@/lib/helpers"
import {
  ProjectSchema,
  type ProjectType,
  PROJECT_INITIAL_VALUES,
} from "@/schema/talent-manager/project"
import type { ActionDialogProps } from "@/types/dialog"
import type {
  ProjectCreate,
  ProjectUpdate,
} from "@/types/talent-manager/project"
import type { CollaboratorTiny } from "@/types/collaborator"
import type { Project } from "@/types/project"
import { CollaboratorSelect } from "./CollaboratorSelect"

const FORM_ID = "project-form"

export function ProjectDialog(
  props: ActionDialogProps<ProjectCreate, ProjectUpdate, Project>,
) {
  const { open, onOpenChange, mode, defaultValues } = props
  const isUpdate = mode === "update"

  const [selectedLead, setSelectedLead] = useState<CollaboratorTiny | null>(
    isUpdate ? defaultValues.lead : null,
  )

  const form = useForm<ProjectType>({
    mode: "onSubmit",
    resolver: zodResolver(ProjectSchema),
    defaultValues:
      isUpdate && defaultValues
        ? {
            name: defaultValues.name,
            description: defaultValues.description ?? "",
            start_date: defaultValues.start_date ?? "",
            end_date: defaultValues.end_date ?? "",
            lead_id: defaultValues.lead?.id ?? "",
          }
        : PROJECT_INITIAL_VALUES,
  })

  const handleSubmit = async (values: ProjectType) => {
    const toastId = toast.loading(
      isUpdate ? "Updating project…" : "Creating project…",
    )
    try {
      const payload = cleanEmptyStrings(values)

      if (props.mode === "update") {
        await props.onUpdate(payload)
      } else {
        await props.onCreate(payload)
      }

      toast.success(isUpdate ? "Project updated!" : "Project created!", {
        id: toastId,
      })
      onOpenChange(false)
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Execution failed.", {
        id: toastId,
      })
    }
  }

  useEffect(() => {
    if (!open) return

    if (isUpdate && defaultValues) {
      form.reset({
        name: defaultValues.name,
        description: defaultValues.description ?? "",
        start_date: defaultValues.start_date ?? "",
        end_date: defaultValues.end_date ?? "",
        lead_id: defaultValues.lead?.id ?? "",
      })
      setSelectedLead(defaultValues.lead)
      return
    }

    form.reset(PROJECT_INITIAL_VALUES)
    setSelectedLead(null)
  }, [open, isUpdate, defaultValues, form])

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isUpdate ? "Update Project" : "Create Project"}
      description={
        isUpdate
          ? "Update project details."
          : "Define a new internal project and assign a project lead."
      }
      footer={
        <DialogFormActions
          formId={FORM_ID}
          submitText={isUpdate ? "Save Changes" : "Create Project"}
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  label="Project Name"
                  placeholder="e.g. Billing System Migration"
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
              name="lead_id"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-1.5 space-y-0">
                  <FormLabel>Project Lead *</FormLabel>
                  <FormControl>
                    <CollaboratorSelect
                      value={selectedLead}
                      onChange={(collab) => {
                        setSelectedLead(collab)
                        field.onChange(collab?.id ?? "")
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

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
                  label="End Date (Optional)"
                  hasError={!!fieldState.error}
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
            name="description"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                value={field.value ?? ""}
                label="Description"
                placeholder="Brief description of the project scope"
                isTextArea
                hasError={!!fieldState.error}
              />
            )}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
