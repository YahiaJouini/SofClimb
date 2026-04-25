import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Phone, Linkedin, Github, MapPin, Building, Globe } from "lucide-react"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { BaseDialog } from "@/components/global/BaseDialog"
import { FormSectionDivider } from "@/components/global/FormSectionDivider"

import {
  ContactInfoSchema,
  type ContactInfoSchemaType,
} from "@/schema/contact-info"
import { cleanEmptyStrings } from "@/lib/helpers"
import type { Collaborator, UpdateContactInfo } from "@/types/collaborator"

type EditContactDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultValues: Collaborator
  onUpdate: (data: UpdateContactInfo) => Promise<unknown>
}

export function EditContactDialog({
  open,
  onOpenChange,
  defaultValues,
  onUpdate,
}: EditContactDialogProps) {
  const form = useForm<ContactInfoSchemaType>({
    mode: "onSubmit",
    resolver: zodResolver(ContactInfoSchema),
    defaultValues: {
      phone_number: defaultValues.phone_number ?? "",
      linkedin_url: defaultValues.linkedin_url ?? "",
      github_url: defaultValues.github_url ?? "",
      street: defaultValues.street ?? "",
      city: defaultValues.city ?? "",
      country: defaultValues.country ?? "",
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        phone_number: defaultValues.phone_number ?? "",
        linkedin_url: defaultValues.linkedin_url ?? "",
        github_url: defaultValues.github_url ?? "",
        street: defaultValues.street ?? "",
        city: defaultValues.city ?? "",
        country: defaultValues.country ?? "",
      })
    }
  }, [open])

  const handleSubmit = async (values: ContactInfoSchemaType) => {
    const toastId = toast.loading("Updating contact info…")
    try {
      const payload = cleanEmptyStrings(values)
      await onUpdate(payload as UpdateContactInfo)
      toast.success("Contact info updated!", { id: toastId })
      onOpenChange(false)
    } catch (err: any) {
      toast.error(err?.response.data.message ?? "Something went wrong.", {
        id: toastId,
        duration: 6000,
      })
    }
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Edit Contact Info"
      description="Update your contact details and social links."
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex max-h-full flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-x-hidden overflow-y-auto pr-2 pb-2">
            <div className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="phone_number"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Phone Number"
                    placeholder="+1 234 567 890"
                    icon={<Phone className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormField
                control={form.control}
                name="linkedin_url"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="LinkedIn URL"
                    placeholder="https://linkedin.com/in/username"
                    icon={<Linkedin className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormField
                control={form.control}
                name="github_url"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="GitHub URL"
                    placeholder="https://github.com/username"
                    icon={<Github className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormSectionDivider title="Location Details" />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="street"
                  render={({ field, fieldState }) => (
                    <InputField
                      {...field}
                      value={field.value ?? ""}
                      label="Street"
                      placeholder="123 Main St"
                      icon={<MapPin className="h-5 w-5" />}
                      hasError={!!fieldState.error}
                    />
                  )}
                />

                <FormField
                  control={form.control}
                  name="city"
                  render={({ field, fieldState }) => (
                    <InputField
                      {...field}
                      value={field.value ?? ""}
                      label="City"
                      placeholder="New York"
                      icon={<Building className="h-5 w-5" />}
                      hasError={!!fieldState.error}
                    />
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="country"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Country"
                    placeholder="United States"
                    icon={<Globe className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />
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
