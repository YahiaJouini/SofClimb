import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Call, Link, Code, Location, Building, Global } from "iconsax-react"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { BaseDialog } from "@/components/global/BaseDialog"

import {
  ContactInfoSchema,
  type ContactInfoSchemaType,
} from "@/schema/contact-info"
import { cleanEmptyStrings } from "@/lib/helpers"
import type { Collaborator, UpdateContactInfo } from "@/types/collaborator"
import type { BaseDialogProps, UpdateMode } from "@/types/dialog"

type Props = UpdateMode<UpdateContactInfo, Collaborator> & BaseDialogProps

const FORM_ID = "edit-contact-form"

export function EditContactDialog({
  open,
  onOpenChange,
  defaultValues,
  onUpdate,
}: Props) {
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
  }, [open, defaultValues, form])

  const handleSubmit = async (values: ContactInfoSchemaType) => {
    const toastId = toast.loading("Updating contact info…")
    try {
      const payload = cleanEmptyStrings(values)
      await onUpdate(payload as UpdateContactInfo)
      toast.success("Contact info updated!", { id: toastId })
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
      title="Edit Contact Info"
      description="Update your contact details and social links."
      footer={
        <DialogFormActions
          formId={FORM_ID}
          loading={form.formState.isSubmitting}
          disabled={form.formState.isSubmitting}
          onCancel={() => onOpenChange(false)}
        />
      }
    >
      <Form {...form}>
        <form
          id={FORM_ID}
          onSubmit={form.handleSubmit(handleSubmit, () => {
            toast.error("Please verify the highlighted fields.")
          })}
          className="flex flex-col gap-6"
        >
          {/* 1. Primary Contact */}
          <FormField
            control={form.control}
            name="phone_number"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                value={field.value ?? ""}
                label="Phone Number"
                placeholder="+1 234 567 890"
                icon={<Call size="18" variant="Outline" color="currentColor" />}
                hasError={!!fieldState.error}
              />
            )}
          />

          {/* 2. Physical Address Block */}
          <div className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="street"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  value={field.value ?? ""}
                  label="Street Address"
                  placeholder="123 Main St"
                  icon={
                    <Location
                      size="18"
                      variant="Outline"
                      color="currentColor"
                    />
                  }
                  hasError={!!fieldState.error}
                />
              )}
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="city"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="City"
                    placeholder="e.g. Tunis"
                    icon={
                      <Building
                        size="18"
                        variant="Outline"
                        color="currentColor"
                      />
                    }
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormField
                control={form.control}
                name="country"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Country"
                    placeholder="e.g. Tunisia"
                    icon={
                      <Global
                        size="18"
                        variant="Outline"
                        color="currentColor"
                      />
                    }
                    hasError={!!fieldState.error}
                  />
                )}
              />
            </div>
          </div>

          {/* 3. Digital Identity Block */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="linkedin_url"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  value={field.value ?? ""}
                  label="LinkedIn URL"
                  placeholder="https://linkedin.com/in/username"
                  icon={
                    <Link size="18" variant="Outline" color="currentColor" />
                  }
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
                  icon={
                    <Code size="18" variant="Outline" color="currentColor" />
                  }
                  hasError={!!fieldState.error}
                />
              )}
            />
          </div>
        </form>
      </Form>
    </BaseDialog>
  )
}
