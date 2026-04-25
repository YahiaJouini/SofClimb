import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { User, Type } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { BaseDialog } from "@/components/global/BaseDialog"
import { FormSectionDivider } from "@/components/global/FormSectionDivider"

import { ProfileSchema, type ProfileSchemaType } from "@/schema/profile"
import { uploadFile } from "@/lib/upload"
import { getFileUrl } from "@/lib/file-url"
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
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [isPublic, setIsPublic] = useState(defaultValues.is_public)

  const form = useForm<ProfileSchemaType>({
    mode: "onSubmit",
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      first_name: defaultValues.first_name,
      last_name: defaultValues.last_name,
      image_url: defaultValues.image_url ?? undefined,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        first_name: defaultValues.first_name,
        last_name: defaultValues.last_name,
        image_url: defaultValues.image_url ?? undefined,
      })
      setSelectedFile(null)
      setPreviewImage(null)
      setIsPublic(defaultValues.is_public)
    }
  }, [open])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    setPreviewImage(URL.createObjectURL(file))
  }

  const initials = `${defaultValues.first_name?.[0] || ""}${defaultValues.last_name?.[0] || ""}`

  const handleSubmit = async (values: ProfileSchemaType) => {
    const toastId = toast.loading("Updating profile…")
    try {
      let imageUrl = values.image_url

      if (selectedFile) {
        imageUrl = await uploadFile(selectedFile)
      }

      await onUpdate({
        first_name: values.first_name,
        last_name: values.last_name,
        image_url: imageUrl,
        is_public: isPublic,
      })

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
          className="flex max-h-full flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-x-hidden overflow-y-auto pr-2 pb-2">
            <div className="flex flex-col gap-4">
              {/* Avatar Upload — hover overlay */}
              <div className="flex justify-center">
                <div className="group relative h-24 w-24">
                  <Avatar className="h-full w-full shrink-0">
                    <AvatarImage
                      src={
                        previewImage ??
                        getFileUrl(defaultValues.image_url) ??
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

              <FormSectionDivider
                title="Privacy Settings"
                description="Manage your profile visibility"
              />

              {/* Privacy Toggle */}
              <div className="bg-muted/50 flex items-center justify-between rounded-md border p-3">
                <div className="space-y-0.5">
                  <Label
                    htmlFor="privacy-toggle"
                    className="text-sm font-medium"
                  >
                    Public Profile
                  </Label>
                  <p className="text-muted-foreground text-xs">
                    Allow others to view your profile
                  </p>
                </div>
                <Switch
                  id="privacy-toggle"
                  checked={isPublic}
                  onCheckedChange={setIsPublic}
                />
              </div>
            </div>
          </div>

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
