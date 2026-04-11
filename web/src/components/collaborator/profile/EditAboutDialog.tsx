import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Briefcase, FileText, ChevronDown } from "lucide-react"

import { Form, FormField } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import InputField from "@/components/global/InputField"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { BaseDialog } from "@/components/global/BaseDialog"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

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

  const currentStatus = form.watch("mobility_status")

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
                onChange={(val) => field.onChange(val === "" ? "" : val)}
                label="Years of Experience"
                placeholder="e.g. 5"
                icon={<Briefcase className="h-5 w-5" />}
                hasError={!!fieldState.error}
              />
            )}
          />

          {/* Mobility Status Dropdown */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Mobility Status</label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-between font-normal"
                  type="button"
                >
                  <span
                    className={currentStatus ? "" : "text-muted-foreground"}
                  >
                    {currentStatus
                      ? MOBILITY_STATUS_LABELS[currentStatus]
                      : "Select mobility status"}
                  </span>
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuLabel>Mobility Status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup
                  value={currentStatus ?? ""}
                  onValueChange={(value) =>
                    form.setValue(
                      "mobility_status",
                      value as UpdateCollaboratorProfile["mobility_status"],
                      { shouldDirty: true },
                    )
                  }
                >
                  {Object.values(MobilityStatus).map((status) => (
                    <DropdownMenuRadioItem key={status} value={status}>
                      {MOBILITY_STATUS_LABELS[status]}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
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
