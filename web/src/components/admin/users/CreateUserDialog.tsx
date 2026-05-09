import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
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
import { useCreateAdminUser } from "@/hooks/mutations/admin/useAdminUserMutations"
import { useDepartments, usePositions } from "@/hooks/query/admin/useAdminUsers"
import { SYSTEM_ROLES } from "@/config/constants"
import type { SystemRole } from "@/types/user"
import toast from "react-hot-toast"

const FORM_ID = "create-user-form"

const createUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  system_role: z.enum(["ADMIN", "HR", "COLLABORATOR"], {
    message: "Role is required",
  }),
  department_id: z.coerce.number().nullable().default(null),
  job_position_id: z.coerce.number().nullable().default(null),
})

type CreateUserFormValues = z.infer<typeof createUserSchema>

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateUserDialog({ open, onOpenChange }: Props) {
  const { mutateAsync, isPending } = useCreateAdminUser()
  const { data: departments } = useDepartments()
  const { data: positions } = usePositions()

  const form = useForm({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      email: "",
      system_role: "COLLABORATOR",
      department_id: null,
      job_position_id: null,
    },
  })

  const onSubmit = async (values: CreateUserFormValues) => {
    try {
      await mutateAsync(values)
      toast.success("User provisioned successfully")
      form.reset()
      onOpenChange(false)
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to create user"
      toast.error(message)
    }
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Provision New User"
      description="Create a new user account. They will receive an OTP on first login."
      footer={
        <DialogFormActions
          loading={isPending}
          submitText="Create User"
          onCancel={() => onOpenChange(false)}
          formId={FORM_ID}
        />
      }
    >
      <Form {...form}>
        <form
          id={FORM_ID}
          onSubmit={form.handleSubmit(onSubmit)}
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
                      <SelectItem value="NONE">No Department</SelectItem>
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
                      <SelectItem value="NONE">No Position</SelectItem>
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
