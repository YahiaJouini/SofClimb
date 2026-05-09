import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Layer, Edit2, Link, Folder2 } from "iconsax-react"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { BaseDialog } from "@/components/global/BaseDialog"
import { cleanEmptyStrings, generateSlug } from "@/lib/helpers"

import {
  categorySchema,
  type CategoryCreateSchema,
} from "@/schema/admin/category"
import type { CategoryCreate, CategoryUpdate } from "@/types/hr/category"
import type { BaseDialogProps } from "@/types/dialog"

// ─── Types ──────────────────────────────────────────────────────────

type ParentContext = {
  id: number
  name: string
} | null

type CategoryDialogBaseProps = BaseDialogProps & {
  parentContext?: ParentContext
}

type CreateProps = CategoryDialogBaseProps & {
  mode: "create"
  onCreate: (data: CategoryCreate) => Promise<unknown>
  onUpdate?: never
  defaultValues?: undefined
}

type UpdateProps = CategoryDialogBaseProps & {
  mode: "update"
  onUpdate: (data: CategoryUpdate) => Promise<unknown>
  onCreate?: never
  defaultValues: {
    id: number
    name: string
    slug: string
    parent_id: number | null
  }
}

type Props = CreateProps | UpdateProps

// ─── Component ──────────────────────────────────────────────────────

export function CategoryDialog(props: Props) {
  const { open, onOpenChange, mode, defaultValues, parentContext } = props
  const isUpdate = mode === "update"
  const isSubcategory = !!(parentContext || (isUpdate && defaultValues?.parent_id))

  const FORM_ID = "category-form"

  const dialogTitle = isUpdate
    ? "Edit Category"
    : isSubcategory
      ? "Add Subcategory"
      : "Add New Category"

  const dialogDescription = isUpdate
    ? "Edit the attributes of this category."
    : isSubcategory
      ? `Create a new subcategory under "${parentContext?.name ?? "parent"}."`
      : "Define a new top-level taxonomy category."

  const initialValues: CategoryCreateSchema = isUpdate
    ? {
        slug: defaultValues.slug ?? "",
        name: defaultValues.name ?? "",
        parent_id: defaultValues.parent_id,
      }
    : {
        slug: "",
        name: "",
        parent_id: parentContext?.id ?? null,
      }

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
      title={dialogTitle}
      description={dialogDescription}
      footer={
        <DialogFormActions
          formId={FORM_ID}
          submitText={
            isUpdate
              ? "Save Changes"
              : isSubcategory
                ? "Create Subcategory"
                : "Create Category"
          }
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
          {/* Parent indicator (read-only) when creating a subcategory */}
          {isSubcategory && parentContext && !isUpdate && (
            <div className="bg-accent/50 border-border flex items-center gap-3 rounded-lg border px-4 py-3">
              <Folder2
                size="20"
                variant="Bulk"
                color="currentColor"
                className="text-primary shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-muted-foreground text-[11px] font-medium uppercase tracking-wider">
                  Parent Category
                </p>
                <p className="text-foreground truncate text-sm font-semibold">
                  {parentContext.name}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  value={field.value || ""}
                  label={isSubcategory ? "Subcategory Name" : "Category Name"}
                  placeholder={
                    isSubcategory
                      ? "e.g. Frontend Development"
                      : "e.g. Software Engineering"
                  }
                  icon={
                    isUpdate ? (
                      <Edit2 size="18" variant="Outline" color="currentColor" />
                    ) : (
                      <Layer size="18" variant="Outline" color="currentColor" />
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
                  placeholder="e.g. frontend-development"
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
        </form>
      </Form>
    </BaseDialog>
  )
}
