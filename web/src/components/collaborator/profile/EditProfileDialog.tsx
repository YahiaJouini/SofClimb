import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { User, Type } from "lucide-react"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import SubmitButton from "@/components/global/SubmitButton"
import { BaseDialog } from "@/components/global/BaseDialog"

import { ProfileSchema, type ProfileSchemaType } from "@/schema/profile"
import type { Collaborator } from "@/types/collaborator"
import type { UpdateUser } from "@/types/user"

type EditProfileDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultValues: Collaborator
  onUpdate: (data: UpdateUser) => Promise<unknown>
}

export function EditProfileDialog({
  open,
  onOpenChange,
  defaultValues,
  onUpdate,
}: EditProfileDialogProps) {
  const form = useForm<ProfileSchemaType>({
    mode: "onSubmit",
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      first_name: defaultValues.first_name,
      last_name: defaultValues.last_name,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        first_name: defaultValues.first_name,
        last_name: defaultValues.last_name,
      })
    }
  }, [open])

  const handleSubmit = async (values: ProfileSchemaType) => {
    const toastId = toast.loading("Updating profile…")
    try {
      await onUpdate(values)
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
      title="Edit Profile"
      description="Update your personal information."
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-5"
        >
          <FormField
            control={form.control}
            name="first_name"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                label="First Name"
                placeholder="John"
                icon={<User className="h-5 w-5" />}
                hasError={!!fieldState.error}
              />
            )}
          />

          <FormField
            control={form.control}
            name="last_name"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                label="Last Name"
                placeholder="Doe"
                icon={<Type className="h-5 w-5" />}
                hasError={!!fieldState.error}
              />
            )}
          />

          <SubmitButton
            text="Save Changes"
            disabled={form.formState.isSubmitting}
            loading={form.formState.isSubmitting}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
