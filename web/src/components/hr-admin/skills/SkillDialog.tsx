import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Sparkles, Pencil, Hash } from "lucide-react"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { BaseDialog } from "@/components/global/BaseDialog"
import { cleanEmptyStrings } from "@/lib/helpers"

import { SkillSchema, type SkillFormValues } from "@/schema/skill"
import type { SkillCreate, SkillUpdate } from "@/types/hr-admin/skill"
import type { Skill } from "@/types/skill"
import type { Category } from "@/types/category"

type CreateMode = {
  mode: "create"
  activeCategoryId: Category["id"]
  onCreate: (data: SkillCreate) => Promise<any>
  onUpdate?: never
  defaultValues?: undefined
}

type UpdateMode = {
  mode: "update"
  onUpdate: (data: SkillUpdate) => Promise<any>
  onCreate?: never
  defaultValues: Skill
}

type SkillDialogProps = (CreateMode | UpdateMode) & {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SkillDialog(props: SkillDialogProps) {
  const { open, onOpenChange, mode, defaultValues } = props
  const isUpdate = mode === "update"

  const initialValues: SkillFormValues = isUpdate
    ? {
        name: defaultValues.name,
        category_id: defaultValues.category_id,
      }
    : { name: "", category_id: props.activeCategoryId }

  const form = useForm<SkillFormValues>({
    resolver: zodResolver(SkillSchema),
    defaultValues: initialValues,
  })

  const handleSubmit = async (values: SkillFormValues) => {
    const toastId = toast.loading(
      isUpdate ? "Updating skill…" : "Creating skill…",
    )
    try {
      const payload = cleanEmptyStrings(values)

      if (props.mode === "update") {
        await props.onUpdate(payload)
      } else {
        await props.onCreate(payload)
      }

      toast.success(isUpdate ? "Skill updated!" : "Skill created!", {
        id: toastId,
      })
      onOpenChange(false)
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Execution failed.", {
        id: toastId,
      })
    }
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isUpdate ? "Update Skill" : "Add New Skill"}
      description={
        isUpdate
          ? "Edit the attributes of this skill."
          : "Define a new skill for this category."
      }
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-4 pb-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  label="Skill Name"
                  placeholder="e.g. Distributed Systems Tracing"
                  icon={
                    isUpdate ? (
                      <Pencil className="h-5 w-5" />
                    ) : (
                      <Sparkles className="h-5 w-5" />
                    )
                  }
                  hasError={!!fieldState.error}
                />
              )}
            />

            {/* Logical guard: show category context but keep it immutable in the form */}
            <div className="bg-muted/30 rounded-lg border border-dashed p-3">
              <div className="text-muted-foreground flex items-center gap-2">
                <Hash className="h-4 w-4" />
                <span className="text-[10px] font-bold tracking-widest uppercase">
                  Target Category ID: {form.getValues("category_id")}
                </span>
              </div>
            </div>

            <input type="hidden" {...form.register("category_id")} />
          </div>

          <DialogFormActions
            submitText={isUpdate ? "Save Changes" : "Create Skill"}
            disabled={form.formState.isSubmitting}
            loading={form.formState.isSubmitting}
            onCancel={() => onOpenChange(false)}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
