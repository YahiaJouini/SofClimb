import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Sparkles, Pencil, Hash, Link } from "lucide-react"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { BaseDialog } from "@/components/global/BaseDialog"
import { cleanEmptyStrings, generateSlug } from "@/lib/helpers"

import type { HRSkill, SkillCreate, SkillUpdate } from "@/types/hr/skill"
import type { Category } from "@/types/category"
import type { BaseDialogProps, CreateMode, UpdateMode } from "@/types/dialog"
import { SkillCreateSchema, type SkillFormValues } from "@/schema/skill"

type Props = BaseDialogProps &
  (
    | (CreateMode<SkillCreate> & { activeCategoryId: Category["id"] })
    | UpdateMode<SkillUpdate, HRSkill>
  )

export function SkillDialog(props: Props) {
  const { open, onOpenChange } = props
  const isUpdate = props.mode === "update"

  let initialValues: SkillFormValues
  if (props.mode === "update") {
    initialValues = {
      slug: props.defaultValues.slug ?? "",
      name: props.defaultValues.name ?? "",
      category_id: props.defaultValues.category?.id ?? 0,
    }
  } else {
    initialValues = {
      slug: "",
      name: "",
      category_id: props.activeCategoryId,
    }
  }

  const form = useForm({
    resolver: zodResolver(SkillCreateSchema),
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
          onSubmit={form.handleSubmit(handleSubmit, () => {
            toast.error("Please fill the form correctly", {})
          })}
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
                  onChange={(value) => {
                    field.onChange(value)
                    if (!isUpdate) {
                      form.setValue("slug", generateSlug(value), {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                  }}
                />
              )}
            />

            <FormField
              control={form.control}
              name="slug"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  label="URL Slug"
                  placeholder="e.g. distributed-systems-tracing"
                  icon={<Link className="h-5 w-5" />}
                  hasError={!!fieldState.error}
                  disabled={isUpdate}
                  onChange={(value) => {
                    const sanitized = generateSlug(value)
                    field.onChange(sanitized)
                  }}
                />
              )}
            />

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
