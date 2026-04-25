import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { BookOpen, MapPin } from "lucide-react"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"

import {
  TrainingSchema,
  type TrainingType,
  TRAINING_INITIAL_VALUES,
} from "@/schema/training"
import { cleanEmptyStrings } from "@/lib/helpers"
import type {
  CreateTraining,
  Training,
  UpdateTraining,
} from "@/types/collaborator"
import { BaseDialog } from "@/components/global/BaseDialog"
import DatePickerField from "@/components/global/DatePickerField"
import { FormSectionDivider } from "@/components/global/FormSectionDivider"

type CreateMode = {
  mode: "create"
  onCreate: (data: CreateTraining) => Promise<Training>
  onUpdate?: never
  defaultValues?: undefined
}

type UpdateMode = {
  mode: "update"
  onUpdate: (data: UpdateTraining) => Promise<Training>
  onCreate?: never
  defaultValues: Training
}

type TrainingDialogProps = (CreateMode | UpdateMode) & {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TrainingDialog(props: TrainingDialogProps) {
  const { open, onOpenChange, mode, defaultValues } = props
  const isUpdate = mode === "update"

  const form = useForm<TrainingType>({
    mode: "onSubmit",
    resolver: zodResolver(TrainingSchema),
    defaultValues: isUpdate
      ? {
          title: defaultValues.title,
          location: defaultValues.location ?? "",
          start_date: defaultValues.start_date,
          end_date: defaultValues.end_date ?? "",
          description: defaultValues.description ?? "",
        }
      : TRAINING_INITIAL_VALUES,
  })

  useEffect(() => {
    if (open) form.reset(isUpdate ? defaultValues : TRAINING_INITIAL_VALUES)
  }, [open])

  const handleSubmit = async (values: TrainingType) => {
    const toastId = toast.loading(
      isUpdate ? "Updating training…" : "Adding training…",
    )
    try {
      const payload = cleanEmptyStrings(values)

      if (props.mode === "update") {
        await props.onUpdate(payload)
      } else {
        await props.onCreate(payload)
      }

      toast.success(isUpdate ? "Training updated!" : "Training added!", {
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
      title={isUpdate ? "Update Training" : "Add Training"}
      description={
        isUpdate
          ? "Edit the details of your training."
          : "Fill in your training details."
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
                    placeholder="e.g. Advanced React Workshop"
                    icon={<BookOpen className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              {/* Location */}
              <FormField
                control={form.control}
                name="location"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Location"
                    placeholder="e.g. Online, Paris, etc."
                    icon={<MapPin className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormSectionDivider title="Duration & Details" />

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
                      disabledDates={(date) => {
                        const start = form.getValues("start_date")
                        return start ? date < new Date(start) : false
                      }}
                    />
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
                    placeholder="Briefly describe the training…"
                    hasError={!!fieldState.error}
                  />
                )}
              />
            </div>
          </div>

          <DialogFormActions
            submitText={isUpdate ? "Save Changes" : "Add Training"}
            disabled={form.formState.isSubmitting}
            loading={form.formState.isSubmitting}
            onCancel={() => onOpenChange(false)}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
