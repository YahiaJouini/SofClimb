import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Briefcase } from "iconsax-react"

import { toast } from "react-hot-toast"
import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import InputField from "@/components/global/InputField"
import DatePickerField from "@/components/global/DatePickerField"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { cleanEmptyStrings } from "@/lib/helpers"
import {
  RoleSchema,
  type RoleType,
  ROLE_INITIAL_VALUES,
} from "@/schema/talent-manager/project"
import type { BaseDialogProps, DialogModeProps } from "@/types/dialog"
import type { ProjectRoleCreate, ProjectRoleUpdate } from "@/types/talent-manager/project"
import { useForm } from "react-hook-form"
import type { SkillTiny } from "@/types/skill"
import { SkillMultiSelect } from "./SkillMultiSelect"
import type z from "zod"
import CategorySidebar from "@/components/global/CategorySidebar"

type Props = DialogModeProps<
  ProjectRoleCreate,
  ProjectRoleUpdate & { skills?: SkillTiny[] }
> &
  BaseDialogProps

const FORM_ID = "role-form"

export function RoleDialog(props: Props) {
  const { open, onOpenChange, mode, defaultValues } = props
  const isUpdate = mode === "update"

  const [skillCategoryId, setSkillCategoryId] = useState<number | null>(null)
  const [selectedSkills, setSelectedSkills] = useState<SkillTiny[]>(
    isUpdate && defaultValues?.skills ? defaultValues.skills : [],
  )

  const form = useForm<z.input<typeof RoleSchema>, unknown, RoleType>({
    resolver: zodResolver(RoleSchema),
    mode: "onSubmit",
    defaultValues:
      isUpdate && defaultValues
        ? {
            title: defaultValues.title,
            description: defaultValues.description ?? "",
            start_date: defaultValues.start_date,
            end_date: defaultValues.end_date ?? "",
            hours_per_week: defaultValues.hours_per_week,
            headcount: defaultValues.headcount ?? 1,
            skill_ids: defaultValues.skills?.map((s) => s.id) ?? [],
          }
        : ROLE_INITIAL_VALUES,
  })

  const handleSubmit = async (values: RoleType) => {
    const toastId = toast.loading(
      isUpdate ? "Updating role…" : "Creating role…",
    )
    try {
      const payload = cleanEmptyStrings(values)

      if (props.mode === "update") {
        await props.onUpdate(payload as ProjectRoleCreate)
      } else {
        await props.onCreate(payload as ProjectRoleCreate)
      }

      toast.success(isUpdate ? "Role updated!" : "Role created!", {
        id: toastId,
      })
      onOpenChange(false)
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Execution failed.", {
        id: toastId,
      })
      console.error(err)
    }
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isUpdate ? "Update Project Need" : "Add Project Need"}
      description="Define a staffing slot with required skills and time commitment."
      className="lg:max-w-250"
      footer={
        <DialogFormActions
          formId={FORM_ID}
          submitText={isUpdate ? "Save Changes" : "Add Role"}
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
            toast.error("Please fill the form correctly", {})
          })}
          className="flex min-h-0 flex-1 gap-6"
        >
          <div className="bg-card border-border flex min-h-0 w-72 shrink-0 flex-col overflow-hidden rounded-xl border shadow-sm">
            <CategorySidebar
              selectedId={skillCategoryId}
              onSelect={(cat) =>
                setSkillCategoryId(cat !== null ? cat.id : null)
              }
            />
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <FormField
                control={form.control}
                name="title"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    label="Role Title"
                    placeholder="e.g. React Developer, QA Tester"
                    icon={
                      <Briefcase
                        size="18"
                        variant="Outline" color="currentColor"
                      />
                    }
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormField
                control={form.control}
                name="hours_per_week"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={String(field.value)}
                    type="number"
                    label="Hours per Week (1-40)"
                    placeholder="e.g. 10, 20, 40"
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormField
                control={form.control}
                name="headcount"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={String(field.value)}
                    type="number"
                    label="Headcount (1-5)"
                    placeholder="e.g. 1, 2, 3"
                    hasError={!!fieldState.error}
                  />
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="start_date"
                render={({ field, fieldState }) => (
                  <DatePickerField
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    label="Start Date"
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormField
                control={form.control}
                name="end_date"
                render={({ field, fieldState }) => (
                  <DatePickerField
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    label="End Date (Optional)"
                    hasError={!!fieldState.error}
                    disabledDates={(date) => {
                      const start = form.getValues("start_date")
                      return start ? date < new Date(start) : false
                    }}
                  />
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  value={field.value ?? ""}
                  label="Description"
                  placeholder="What this role entails"
                  isTextArea
                  hasError={!!fieldState.error}
                />
              )}
            />

            <FormField
              control={form.control}
              name="skill_ids"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-1.5 space-y-0">
                  <FormLabel>Required Skills *</FormLabel>
                  <FormControl>
                    <SkillMultiSelect
                      parentCategoryId={skillCategoryId}
                      disabled={skillCategoryId === null}
                      values={selectedSkills}
                      onChange={(newSkills) => {
                        setSelectedSkills(newSkills)
                        field.onChange(newSkills.map((s) => s.id))
                      }}
                    />
                  </FormControl>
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
