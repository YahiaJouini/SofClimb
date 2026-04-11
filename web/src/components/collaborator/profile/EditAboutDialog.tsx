import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Briefcase, FileText } from "lucide-react"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { BaseDialog } from "@/components/global/BaseDialog"

import {
  CollaboratorProfileSchema,
  type CollaboratorProfileSchemaType,
} from "@/schema/collaborator-profile"
import { cleanEmptyStrings } from "@/lib/helpers"
import type { Collaborator, UpdateCollaboratorProfile } from "@/types/collaborator"

type EditAboutDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultValues: Collaborator
  onUpdate: (data: UpdateCollaboratorProfile) => Promise<unknown>
}

export function EditAboutDialog({
  open,
  onOpenChange,
  defaultValues,
  onUpdate,
}: EditAboutDialogProps) {
  const form = useForm<CollaboratorProfileSchemaType>({
    mode: "onSubmit",
    resolver: zodResolver(CollaboratorProfileSchema),
    defaultValues: {
      bio: defaultValues.bio ?? "",
      years_of_experience: defaultValues.years_of_experience != null
        ? String(defaultValues.years_of_experience)
        : "",
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        bio: defaultValues.bio ?? "",
        years_of_experience: defaultValues.years_of_experience != null
          ? String(defaultValues.years_of_experience)
          : "",
      })
    }
  }, [open])

  const handleSubmit = async (values: CollaboratorProfileSchemaType) => {
    const toastId = toast.loading("Updating profile…")
    try {
      const cleaned = cleanEmptyStrings(values)
      const payload: UpdateCollaboratorProfile = {
        ...cleaned,
        years_of_experience: cleaned.years_of_experience
          ? Number(cleaned.years_of_experience)
          : undefined,
      }
      await onUpdate(payload)
      toast.success("Profile updated!", { id: toastId })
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
      title="Edit About"
      description="Update your bio and experience."
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-5"
        >
          <FormField
            control={form.control}
            name="bio"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                value={field.value ?? ""}
                label="Bio"
                placeholder="Tell us about yourself…"
                icon={<FileText className="h-5 w-5" />}
                hasError={!!fieldState.error}
              />
            )}
          />

          <FormField
            control={form.control}
            name="years_of_experience"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                value={String(field.value ?? "")}
                onChange={(val) =>
                  field.onChange(val === "" ? "" : val)
                }
                label="Years of Experience"
                placeholder="e.g. 5"
                icon={<Briefcase className="h-5 w-5" />}
                hasError={!!fieldState.error}
              />
            )}
          />

          <DialogFormActions
            loading={form.formState.isSubmitting}
            disabled={form.formState.isSubmitting}
            onCancel={() => onOpenChange(false)}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
