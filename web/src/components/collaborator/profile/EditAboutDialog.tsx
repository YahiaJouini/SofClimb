import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Briefcase, DocumentText } from "iconsax-react"

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { BaseDialog } from "@/components/global/BaseDialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import {
  CollaboratorProfileSchema,
  type CollaboratorProfileSchemaType,
} from "@/schema/collaborator-profile"
import { cleanEmptyStrings } from "@/lib/helpers"
import type {
  Collaborator,
  UpdateCollaboratorProfile,
} from "@/types/collaborator"
import { MobilityStatus, MOBILITY_STATUS_LABELS } from "@/types/collaborator"
import type { BaseDialogProps, UpdateMode } from "@/types/dialog"

type Props = UpdateMode<UpdateCollaboratorProfile, Collaborator> &
  BaseDialogProps

const FORM_ID = "edit-about-form"

export function EditAboutDialog({
  open,
  onOpenChange,
  defaultValues,
  onUpdate,
}: Props) {
  const form = useForm<CollaboratorProfileSchemaType>({
    mode: "onSubmit",
    resolver: zodResolver(CollaboratorProfileSchema),
    defaultValues: {
      bio: defaultValues.bio ?? "",
      years_of_experience:
        defaultValues.years_of_experience != null
          ? String(defaultValues.years_of_experience)
          : "",
      mobility_status: defaultValues.mobility_status ?? undefined,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        bio: defaultValues.bio ?? "",
        years_of_experience:
          defaultValues.years_of_experience != null
            ? String(defaultValues.years_of_experience)
            : "",
        mobility_status: defaultValues.mobility_status ?? undefined,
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
        mobility_status: values.mobility_status,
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
            toast.error("Please fill the form correctly", {})
          })}
          className="flex flex-col gap-6"
        >
          {/* Bio */}
          <FormField
            control={form.control}
            name="bio"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                value={field.value ?? ""}
                label="Bio"
                placeholder="Tell us about yourself…"
                isTextArea
                icon={<DocumentText size="18" variant="Outline" color="currentColor" />}
                hasError={!!fieldState.error}
              />
            )}
          />

          {/* Experience & Mobility Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="years_of_experience"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  value={String(field.value ?? "")}
                  onChange={(val) => field.onChange(val === "" ? "" : val)}
                  label="Years of Experience"
                  placeholder="e.g. 5"
                  icon={<Briefcase size="18" variant="Outline" color="currentColor" />}
                  hasError={!!fieldState.error}
                />
              )}
            />

            {/* Mobility Status Dropdown */}
            <FormField
              control={form.control}
              name="mobility_status"
              render={({ field }) => (
                <FormItem className="space-y-0.5">
                  <FormLabel className="text-sm font-medium">
                    Mobility Status
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full py-2">
                        <SelectValue placeholder="Select mobility status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="border-border w-full border">
                      {Object.values(MobilityStatus).map((status) => (
                        <SelectItem key={status} value={status}>
                          {MOBILITY_STATUS_LABELS[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
