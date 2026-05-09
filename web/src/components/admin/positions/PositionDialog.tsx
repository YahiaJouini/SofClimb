import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Briefcase, Edit2 } from "iconsax-react"

import { Form, FormField } from "@/components/ui/form"
import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import InputField from "@/components/global/InputField"
import type { Position, PositionCreate, PositionUpdate } from "@/types/admin/user"
import type { ActionDialogProps } from "@/types/dialog"
import { positionSchema, type PositionFormValues } from "@/schema/admin/position"

const FORM_ID = "position-form"

export function PositionDialog(
  props: ActionDialogProps<PositionCreate, PositionUpdate, Position>,
) {
  const { open, onOpenChange, mode } = props
  const isUpdate = mode === "update"

  const initialValues: PositionFormValues = isUpdate
    ? {
        title: props.defaultValues.title,
        description: props.defaultValues.description ?? null,
      }
    : { title: "", description: null }

  const form = useForm({
    resolver: zodResolver(positionSchema),
    defaultValues: initialValues,
  })

  const handleSubmit = async (values: PositionFormValues) => {
    const toastId = toast.loading(
      isUpdate ? "Updating position…" : "Creating position…",
    )
    try {
      if (props.mode === "update") {
        await props.onUpdate(values)
      } else {
        await props.onCreate(values)
      }
      toast.success(
        isUpdate ? "Position updated!" : "Position created!",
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
      title={isUpdate ? "Edit Job Position" : "Add New Job Position"}
      description={
        isUpdate
          ? "Edit the position details."
          : "Define a new job position for the organization."
      }
      footer={
        <DialogFormActions
          formId={FORM_ID}
          submitText={isUpdate ? "Save Changes" : "Create Position"}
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
            name="title"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                value={field.value || ""}
                label="Position Title"
                placeholder="e.g. Senior Fullstack Developer"
                icon={
                  isUpdate ? (
                    <Edit2 size="18" variant="Outline" color="currentColor" />
                  ) : (
                    <Briefcase size="18" variant="Outline" color="currentColor" />
                  )
                }
                hasError={!!fieldState.error}
              />
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                value={field.value || ""}
                label="Description"
                placeholder="Brief description of this role…"
                hasError={!!fieldState.error}
                onChange={(v) => field.onChange(v || null)}
              />
            )}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
