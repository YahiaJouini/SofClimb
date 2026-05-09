import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Sms, Edit2 } from "iconsax-react"

import { Form, FormField } from "@/components/ui/form"
import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import InputField from "@/components/global/InputField"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { useDepartments, usePositions } from "@/hooks/query/admin/useAdminUsers"
import { SYSTEM_ROLES } from "@/config/constants"
import type { SystemRole } from "@/types/user"
import type { AdminUser, AdminUserCreate, AdminUserUpdate } from "@/types/admin/user"
import type { ActionDialogProps } from "@/types/dialog"
import { userFormSchema, type UserFormValues } from "@/schema/admin/user"

const FORM_ID = "user-form"

export function UserDialog(
  props: ActionDialogProps<AdminUserCreate, AdminUserUpdate, AdminUser>,
) {
  const { open, onOpenChange, mode } = props
  const isUpdate = mode === "update"

  const { data: departments } = useDepartments()
  const { data: positions } = usePositions()

  const initialValues: UserFormValues = isUpdate
    ? {
        email: props.defaultValues.email,
        system_role: props.defaultValues.system_role,
        department_id: props.defaultValues.department?.id ?? null,
        job_position_id: props.defaultValues.job_position?.id ?? null,
      }
    : {
        email: "",
        system_role: "COLLABORATOR",
        department_id: null,
        job_position_id: null,
      }

  const form = useForm({
    resolver: zodResolver(userFormSchema),
    defaultValues: initialValues,
  })

  const handleSubmit = async (values: UserFormValues) => {
    const toastId = toast.loading(
      isUpdate ? "Updating user…" : "Provisioning user…",
    )
    try {
      if (props.mode === "update") {
        await props.onUpdate(values)
      } else {
        await props.onCreate(values)
      }
      toast.success(
        isUpdate ? "User updated!" : "User provisioned successfully",
        { id: toastId },
      )
      onOpenChange(false)
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Operation failed."
      toast.error(message, { id: toastId })
    }
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isUpdate ? "Edit User" : "Provision New User"}
      description={
        isUpdate
          ? "Update this user's role and relational bindings."
          : "Create a new user account. They will receive an OTP on first login."
      }
      footer={
        <DialogFormActions
          formId={FORM_ID}
          submitText={isUpdate ? "Save Changes" : "Create User"}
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
            toast.error("Please fill the form correctly")
          })}
          className="flex flex-col gap-5"
        >
          {/* Email */}
          <FormField
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <InputField
                type="email"
                label="Email Address"
                placeholder="user@sofrecom.com"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                hasError={!!fieldState.error}
                icon={
                  isUpdate ? (
                    <Edit2 size="18" variant="Outline" color="currentColor" />
                  ) : (
                    <Sms size="18" variant="Outline" color="currentColor" />
                  )
                }
              />
            )}
          />

          {/* System Role */}
          <FormField
            control={form.control}
            name="system_role"
            render={({ field }) => (
              <FormItem className="flex w-full flex-col gap-1.5 space-y-0">
                <FormLabel className="text-foreground text-sm font-medium">
                  System Role
                </FormLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {(Object.keys(SYSTEM_ROLES) as SystemRole[]).map(
                      (role) => (
                        <SelectItem key={role} value={role}>
                          {SYSTEM_ROLES[role]}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            {/* Department */}
            <FormField
              control={form.control}
              name="department_id"
              render={({ field }) => (
                <FormItem className="flex w-full flex-col gap-1.5 space-y-0">
                  <FormLabel className="text-foreground text-sm font-medium">
                    Department
                  </FormLabel>
                  <Select
                    value={field.value ? String(field.value) : "NONE"}
                    onValueChange={(v) =>
                      field.onChange(v === "NONE" ? null : Number(v))
                    }
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="NONE">Unassigned</SelectItem>
                      {departments?.map((dept) => (
                        <SelectItem key={dept.id} value={String(dept.id)}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Job Position */}
            <FormField
              control={form.control}
              name="job_position_id"
              render={({ field }) => (
                <FormItem className="flex w-full flex-col gap-1.5 space-y-0">
                  <FormLabel className="text-foreground text-sm font-medium">
                    Job Position
                  </FormLabel>
                  <Select
                    value={field.value ? String(field.value) : "NONE"}
                    onValueChange={(v) =>
                      field.onChange(v === "NONE" ? null : Number(v))
                    }
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select position" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="NONE">Unassigned</SelectItem>
                      {positions?.map((pos) => (
                        <SelectItem key={pos.id} value={String(pos.id)}>
                          {pos.title}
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
