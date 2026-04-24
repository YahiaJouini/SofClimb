import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Briefcase } from "lucide-react"

import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { CollaboratorSearch } from "./CollaboratorSearch"
import InputField from "@/components/global/InputField"
import DatePickerField from "@/components/global/DatePickerField"
import { FormSectionDivider } from "@/components/global/FormSectionDivider"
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
} from "@/schema/hr/project"
import type { CollaboratorTiny, ProjectCreate } from "@/types/hr/project"

type CreateMode = {
  mode: "create"
  onCreate: (data: ProjectCreate) => Promise<void>
  onUpdate?: never
  defaultValues?: undefined
}

type UpdateMode = {
  mode: "update"
  onUpdate: (data: ProjectCreate) => Promise<void>
  onCreate?: never
  defaultValues: Partial<ProjectCreate> & { lead?: CollaboratorTiny }
}

type ProjectDialogProps = (CreateMode | UpdateMode) & {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ProjectDialog(props: ProjectDialogProps) {
  const { open, onOpenChange, mode, defaultValues } = props
  const isUpdate = mode === "update"

  const [selectedLead, setSelectedLead] = useState<CollaboratorTiny | null>(null)

  const form = useForm<ProjectType>({
    mode: "onSubmit",
    resolver: zodResolver(ProjectSchema),
    defaultValues: isUpdate && defaultValues
      ? {
          name: defaultValues.name ?? "",
          description: defaultValues.description ?? "",
          start_date: defaultValues.start_date ?? "",
          end_date: defaultValues.end_date ?? "",
          lead_id: defaultValues.lead_id ?? "",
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
        await props.onUpdate(payload as ProjectCreate)
      } else {
        await props.onCreate(payload as ProjectCreate)
      }

      toast.success(isUpdate ? "Project updated!" : "Project created!", {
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
      title={isUpdate ? "Update Project" : "Create Project"}
      description={
        isUpdate
          ? "Update project details."
          : "Define a new internal project and assign a project lead."
      }
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex max-h-[80vh] flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-x-hidden overflow-y-auto pr-2 pb-2">
            <div className="flex flex-col gap-4">
              <FormField
                control={form.control as any}
                name="name"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    label="Project Name"
                    placeholder="e.g. Billing System Migration"
                    icon={<Briefcase className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormField
                control={form.control as any}
                name="description"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Description"
                    placeholder="Brief description of the project scope"
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormSectionDivider title="Duration & Lead" />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control as any}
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
                  control={form.control as any}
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
                control={form.control as any}
                name="lead_id"
                render={() => (
                  <FormItem className="flex flex-col gap-1.5 space-y-0">
                    <FormLabel>Project Lead *</FormLabel>
                    <FormControl>
                      <CollaboratorSearch
                        onSelect={(collab) => {
                          setSelectedLead(collab)
                          form.setValue("lead_id", collab.id, { shouldValidate: true })
                        }}
                        selectedCollaborator={selectedLead}
                        onClear={() => {
                          setSelectedLead(null)
                          form.setValue("lead_id", "", { shouldValidate: true })
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <DialogFormActions
            submitText={isUpdate ? "Save Changes" : "Create Project"}
            disabled={form.formState.isSubmitting}
            loading={form.formState.isSubmitting}
            onCancel={() => onOpenChange(false)}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
