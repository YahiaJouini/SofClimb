import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Building3, Edit2 } from "iconsax-react"

import { Form, FormField } from "@/components/ui/form"
import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import InputField from "@/components/global/InputField"
import type { Department, DepartmentCreate, DepartmentUpdate } from "@/types/admin/user"
import type { ActionDialogProps } from "@/types/dialog"
import { departmentSchema, type DepartmentFormValues } from "@/schema/admin/department"

const FORM_ID = "department-form"

export function DepartmentDialog(
  props: ActionDialogProps<DepartmentCreate, DepartmentUpdate, Department>,
) {
  const { open, onOpenChange, mode } = props
  const isUpdate = mode === "update"

  const initialValues: DepartmentFormValues = isUpdate
    ? { name: props.defaultValues.name }
    : { name: "" }

  const form = useForm({
    resolver: zodResolver(departmentSchema),
    defaultValues: initialValues,
  })

  const handleSubmit = async (values: DepartmentFormValues) => {
    const toastId = toast.loading(
      isUpdate ? "Updating department…" : "Creating department…",
    )
    try {
      if (props.mode === "update") {
        await props.onUpdate(values)
      } else {
        await props.onCreate(values)
      }
      toast.success(
        isUpdate ? "Department updated!" : "Department created!",
        { id: toastId },
      )
      onOpenChange(false)
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Operation failed."
      toast.error(message, { id: toastId })
    }
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isUpdate ? "Edit Department" : "Add New Department"}
      description={
        isUpdate
          ? "Edit the department name."
          : "Create a new organizational department."
      }
      footer={
        <DialogFormActions
          formId={FORM_ID}
          submitText={isUpdate ? "Save Changes" : "Create Department"}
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
            toast.error("Please fill the form correctly")
          })}
          className="flex flex-col gap-6"
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                value={field.value || ""}
                label="Department Name"
                placeholder="e.g. Software Engineering"
                icon={
                  isUpdate ? (
                    <Edit2 size="18" variant="Outline" color="currentColor" />
                  ) : (
                    <Building3 size="18" variant="Outline" color="currentColor" />
                  )
                }
                hasError={!!fieldState.error}
              />
            )}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
