import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Layers, Pencil, Link } from "lucide-react"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { BaseDialog } from "@/components/global/BaseDialog"
import { cleanEmptyStrings, generateSlug } from "@/lib/helpers"

import {
  categorySchema,
  type CategoryCreateSchema,
} from "@/schema/admin/category"
import type {
  CategoryCreate,
  CategoryUpdate,
  AdminCategory,
} from "@/types/admin/category"

type CreateMode = {
  mode: "create"
  onCreate: (data: CategoryCreate) => Promise<any>
  onUpdate?: never
  defaultValues?: undefined
}

type UpdateMode = {
  mode: "update"
  onUpdate: (data: CategoryUpdate) => Promise<any>
  onCreate?: never
  defaultValues: AdminCategory
}

type CategoryDialogProps = (CreateMode | UpdateMode) & {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CategoryDialog(props: CategoryDialogProps) {
  const { open, onOpenChange, mode, defaultValues } = props
  const isUpdate = mode === "update"

  const initialValues: CategoryCreateSchema = isUpdate
    ? {
        slug: defaultValues.slug,
        name: defaultValues.name,
        parent_id: defaultValues.parent_id,
      }
    : { slug: "", name: "", parent_id: null }

  const form = useForm<CategoryCreateSchema>({
    resolver: zodResolver(categorySchema),
    defaultValues: initialValues,
  })

  const handleSubmit = async (values: CategoryCreateSchema) => {
    const toastId = toast.loading(
      isUpdate ? "Updating category…" : "Creating category…",
    )
    try {
      const payload = cleanEmptyStrings(values) as CategoryCreate

      if (props.mode === "update") {
        await props.onUpdate(payload)
      } else {
        await props.onCreate(payload)
      }

      toast.success(isUpdate ? "Category updated!" : "Category created!", {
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
      title={isUpdate ? "Update Category" : "Add New Category"}
      description={
        isUpdate
          ? "Edit the attributes of this category."
          : "Define a new taxonomy category."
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
                  value={field.value || ""}
                  label="Category Name"
                  placeholder="e.g. Software Engineering"
                  icon={
                    isUpdate ? (
                      <Pencil className="h-5 w-5" />
                    ) : (
                      <Layers className="h-5 w-5" />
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
                  value={field.value ?? ""}
                  label="URL Slug"
                  placeholder="e.g. software-engineering"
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
          </div>

          <DialogFormActions
            submitText={isUpdate ? "Save Changes" : "Create Category"}
            disabled={form.formState.isSubmitting}
            loading={form.formState.isSubmitting}
            onCancel={() => onOpenChange(false)}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
