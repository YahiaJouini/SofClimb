import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { User, Type } from "lucide-react"

import { Form, FormField } from "@/components/ui/form"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import InputField from "@/components/global/InputField"
import SubmitButton from "@/components/global/SubmitButton"
import { BaseDialog } from "@/components/global/BaseDialog"

import { ProfileSchema, type ProfileSchemaType } from "@/schema/profile"
import { uploadFile } from "@/api/upload"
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
  const [previewImage, setPreviewImage] = useState<string | null>(null)

  const form = useForm<ProfileSchemaType>({
    mode: "onSubmit",
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      first_name: defaultValues.first_name,
      last_name: defaultValues.last_name,
      image_url: defaultValues.image_url,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        first_name: defaultValues.first_name,
        last_name: defaultValues.last_name,
        image_url: defaultValues.image_url,
      })
      setPreviewImage(null)
    }
  }, [open])

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // show local preview immediately
    setPreviewImage(URL.createObjectURL(file))

    try {
      const url = await uploadFile(file)
      form.setValue("image_url", url)
    } catch {
      toast.error("Failed to upload image.")
      setPreviewImage(null)
    }
  }

  const initials = `${defaultValues.first_name[0]}${defaultValues.last_name[0]}`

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
          {/* Avatar Upload */}
          <div className="flex justify-center">
            <div className="group relative">
              <Avatar className="h-24 w-24">
                <AvatarImage
                  src={
                    previewImage ??
                    defaultValues.image_url ??
                    undefined
                  }
                  alt={defaultValues.first_name}
                />
                <AvatarFallback className="bg-primary/10 text-primary text-2xl font-medium">
                  {initials}
                </AvatarFallback>
              </Avatar>

              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                <label
                  htmlFor="avatar-upload"
                  className="bg-primary cursor-pointer rounded-md px-3 py-1 text-xs font-medium text-white"
                >
                  Change
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  id="avatar-upload"
                  className="hidden"
                />
              </div>
            </div>
          </div>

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
