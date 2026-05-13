import { useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "react-hot-toast"
import { Hashtag, TextBlock } from "iconsax-react"

import { BaseDialog } from "@/components/global/BaseDialog"
import CategorySidebar from "@/components/global/CategorySidebar"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import InputField from "@/components/global/InputField"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { generateSlug } from "@/lib/helpers"
import type {
  HrSkillRequestRow,
  SkillRequestApprovePayload,
} from "@/types/hr/skill-request"

const FORM_ID = "approve-skill-request-form"

const approveSchema = z.object({
  category_id: z.number().int().positive("Pick a category"),
  confirmed_name: z.string().min(1, "Name is required").max(255),
  slug: z
    .string()
    .min(1, "Slug is required")
    .max(255)
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, and hyphens only"),
})

type ApproveFormValues = z.infer<typeof approveSchema>

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  row: HrSkillRequestRow | null
  isSubmitting: boolean
  onApprove: (requestId: number, payload: SkillRequestApprovePayload) => Promise<void>
}

export function ApproveSkillDialog({
  open,
  onOpenChange,
  row,
  isSubmitting,
  onApprove,
}: Props) {
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const slugTouched = useRef(false)

  const form = useForm<ApproveFormValues>({
    resolver: zodResolver(approveSchema),
    defaultValues: {
      category_id: 0,
      confirmed_name: "",
      slug: "",
    },
  })

  useEffect(() => {
    if (!open || !row) return
    slugTouched.current = false
    const initialName = row.skill_name.trim()
    const initialSlug = generateSlug(initialName)
    setCategoryId(null)
    form.reset({
      category_id: 0,
      confirmed_name: initialName,
      slug: initialSlug,
    })
  }, [open, row, form])

  const confirmedName = form.watch("confirmed_name")

  useEffect(() => {
    if (!open || slugTouched.current) return
    const next = generateSlug(confirmedName || "")
    form.setValue("slug", next, { shouldValidate: true })
  }, [confirmedName, form, open])

  useEffect(() => {
    if (categoryId != null) {
      form.setValue("category_id", categoryId, { shouldValidate: true })
    }
  }, [categoryId, form])

  const handleSubmit = async (values: ApproveFormValues) => {
    if (!row) return
    const toastId = toast.loading("Approving request…")
    try {
      await onApprove(row.id, {
        category_id: values.category_id,
        confirmed_name: values.confirmed_name.trim(),
        slug: values.slug.trim(),
      })
      toast.success("Skill approved and linked to collaborator.", {
        id: toastId,
      })
      onOpenChange(false)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Approval failed."
      toast.error(msg, { id: toastId })
    }
  }

  if (!row) return null

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Approve skill request"
      description="Choose the canonical category, confirm the registry name and slug, then approve. If a matching skill already exists, it will be reused."
      className="lg:max-w-200"
      footer={
        <DialogFormActions
          formId={FORM_ID}
          submitText="Approve"
          loading={isSubmitting}
          disabled={categoryId == null}
          onCancel={() => onOpenChange(false)}
        />
      }
    >
      <Form {...form}>
        <form
          id={FORM_ID}
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex min-h-0 flex-1 gap-6"
        >
          <div className="bg-card border-border flex min-h-0 w-72 shrink-0 flex-col overflow-hidden rounded-xl border shadow-sm">
            <CategorySidebar
              selectedId={categoryId}
              onSelect={(cat) =>
                setCategoryId(cat !== null ? cat.id : null)
              }
            />
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-4">
            <FormField
              control={form.control}
              name="confirmed_name"
              render={({ field, fieldState }) => (
                <FormItem className="space-y-0">
                  <FormLabel className="sr-only">Confirmed name</FormLabel>
                  <FormControl>
                    <InputField
                      value={field.value}
                      onBlur={field.onBlur}
                      label="Confirmed skill name"
                      placeholder="Canonical name in the registry"
                      icon={
                        <TextBlock
                          size="18"
                          variant="Outline"
                          color="currentColor"
                        />
                      }
                      hasError={!!fieldState.error}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="slug"
              render={({ field, fieldState }) => (
                <FormItem className="space-y-0">
                  <FormLabel className="sr-only">Slug</FormLabel>
                  <FormControl>
                    <InputField
                      value={field.value}
                      onBlur={() => {
                        field.onBlur()
                        if (field.value) slugTouched.current = true
                      }}
                      label="Slug"
                      placeholder="url-friendly-identifier"
                      icon={
                        <Hashtag
                          size="18"
                          variant="Outline"
                          color="currentColor"
                        />
                      }
                      hasError={!!fieldState.error}
                      onChange={(v) => {
                        slugTouched.current = true
                        field.onChange(v)
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </form>
      </Form>
    </BaseDialog>
  )
}
