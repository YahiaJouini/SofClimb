import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { MagicStar, Edit2, Hashtag, Link } from "iconsax-react"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { BaseDialog } from "@/components/global/BaseDialog"
import { cleanEmptyStrings, generateSlug } from "@/lib/helpers"

import type { TMSkill, SkillCreate, SkillUpdate } from "@/types/talent-manager/skill"
import type { Category } from "@/types/category"
import type { BaseDialogProps, CreateMode, UpdateMode } from "@/types/dialog"
import { SkillCreateSchema, type SkillFormValues } from "@/schema/skill"

type Props = BaseDialogProps &
  (
    | (CreateMode<SkillCreate> & { activeCategoryId: Category["id"] })
    | UpdateMode<SkillUpdate, TMSkill>
  )

const FORM_ID = "skill-form"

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
      footer={
        <DialogFormActions
          formId={FORM_ID}
          submitText={isUpdate ? "Save Changes" : "Create Skill"}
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
                  label="Skill Name"
                  placeholder="e.g. Distributed Systems Tracing"
                  icon={
                    isUpdate ? (
                      <Edit2 size="18" variant="Outline" color="currentColor" />
                    ) : (
                      <MagicStar size="18" variant="Outline" color="currentColor" />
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
                  icon={<Link size="18" variant="Outline" color="currentColor" />}
                  hasError={!!fieldState.error}
                  disabled={isUpdate}
                  onChange={(value) => {
                    const sanitized = generateSlug(value)
                    field.onChange(sanitized)
                  }}
                />
              )}
            />
          </div>

          <div className="bg-muted/30 rounded-lg border border-dashed p-3">
            <div className="text-muted-foreground flex items-center gap-2">
              <Hashtag size="18" variant="Outline" color="currentColor" />
              <span className="text-[10px] font-bold tracking-widest uppercase">
                Target Category ID: {form.getValues("category_id")}
              </span>
            </div>
          </div>

          <input type="hidden" {...form.register("category_id")} />
        </form>
      </Form>
    </BaseDialog>
  )
}
