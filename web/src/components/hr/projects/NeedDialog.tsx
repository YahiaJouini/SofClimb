import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import { X, Briefcase } from "lucide-react"
import { toast } from "sonner"

import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { Badge } from "@/components/ui/badge"
import InputField from "@/components/global/InputField"
import DatePickerField from "@/components/global/DatePickerField"
import { FormSectionDivider } from "@/components/global/FormSectionDivider"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { getSkills } from "@/api/skill"
import { cleanEmptyStrings } from "@/lib/helpers"
import {
  NeedSchema,
  type NeedType,
  NEED_INITIAL_VALUES,
} from "@/schema/hr/project"
import type { ProjectNeedCreate, SkillTiny } from "@/types/hr/project"

type CreateMode = {
  mode: "create"
  onCreate: (data: ProjectNeedCreate) => Promise<void>
  onUpdate?: never
  defaultValues?: undefined
}

type UpdateMode = {
  mode: "update"
  onUpdate: (data: ProjectNeedCreate) => Promise<void>
  onCreate?: never
  defaultValues: Partial<ProjectNeedCreate> & { skills?: SkillTiny[] }
}

type NeedDialogProps = (CreateMode | UpdateMode) & {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function NeedDialog(props: NeedDialogProps) {
  const { open, onOpenChange, mode, defaultValues } = props
  const isUpdate = mode === "update"

  const [selectedSkills, setSelectedSkills] = useState<SkillTiny[]>([])
  const [skillSearch, setSkillSearch] = useState("")

  const form = useForm<NeedType>({
    mode: "onSubmit",
    resolver: zodResolver(NeedSchema) as any,
    defaultValues: isUpdate && defaultValues
      ? {
          title: defaultValues.title ?? "",
          description: defaultValues.description ?? "",
          start_date: defaultValues.start_date ?? "",
          end_date: defaultValues.end_date ?? "",
          hours_per_week: defaultValues.hours_per_week ?? ("" as unknown as number),
          skill_ids: defaultValues.skills?.map((s) => s.id) ?? [],
        }
      : NEED_INITIAL_VALUES,
  })



  // Fetch all skills for the skill picker
  const { data: skillsData } = useQuery({
    queryKey: ["all-skills-for-picker"],
    queryFn: () =>
      getSkills({ page: 1, size: 500, search: null, categoryId: null }),
    staleTime: 60_000,
  })

  const allSkills = skillsData?.items ?? []

  const filteredSkills = allSkills.filter(
    (s) =>
      s.name.toLowerCase().includes(skillSearch.toLowerCase()) &&
      !selectedSkills.some((sel) => sel.id === s.id),
  )

  const addSkill = (skill: SkillTiny) => {
    const newSkills = [...selectedSkills, skill]
    setSelectedSkills(newSkills)
    form.setValue("skill_ids", newSkills.map((s) => s.id), { shouldValidate: true })
    setSkillSearch("")
  }

  const removeSkill = (skillId: number) => {
    const newSkills = selectedSkills.filter((s) => s.id !== skillId)
    setSelectedSkills(newSkills)
    form.setValue("skill_ids", newSkills.map((s) => s.id), { shouldValidate: true })
  }

  const handleSubmit = async (values: NeedType) => {
    const toastId = toast.loading(
      isUpdate ? "Updating need…" : "Creating need…",
    )
    try {
      const payload = cleanEmptyStrings(values)

      if (props.mode === "update") {
        await props.onUpdate(payload as ProjectNeedCreate)
      } else {
        await props.onCreate(payload as ProjectNeedCreate)
      }

      toast.success(isUpdate ? "Project need updated!" : "Project need added!", {
        id: toastId,
      })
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
      title={isUpdate ? "Update Project Need" : "Add Project Need"}
      description="Define a staffing slot with required skills and time commitment."
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit as any)}
          className="flex max-h-[80vh] flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-x-hidden overflow-y-auto pr-2 pb-2">
            <div className="flex flex-col gap-4">
              <FormField
                control={form.control as any}
                name="title"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    label="Role Title"
                    placeholder="e.g. React Developer, QA Tester"
                    icon={<Briefcase className="h-5 w-5" />}
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormField
                control={form.control as any}
                name="description"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    value={field.value ?? ""}
                    label="Description"
                    placeholder="What this role entails"
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormSectionDivider title="Duration & Commitment" />

              <FormField
                control={form.control as any}
                name="hours_per_week"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    type="number"
                    label="Hours per Week (1-40)"
                    placeholder="e.g. 10, 20, 40"
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control as any}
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
                  control={form.control as any}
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

              <FormSectionDivider title="Requirements" />

              {/* Skill picker */}
              <FormField
                control={form.control as any}
                name="skill_ids"
                render={() => (
                  <FormItem className="flex flex-col gap-1.5 space-y-0">
                    <FormLabel>Required Skills *</FormLabel>
                    
                    {/* Selected skills */}
                    {selectedSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {selectedSkills.map((skill) => (
                          <Badge
                            key={skill.id}
                            variant="secondary"
                            className="gap-1 pr-1"
                          >
                            {skill.name}
                            <button
                              type="button"
                              onClick={() => removeSkill(skill.id)}
                              className="hover:bg-muted rounded-full p-0.5 transition-colors"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}

                    <FormControl>
                      <div className="relative">
                        <input
                          type="text"
                          value={skillSearch}
                          onChange={(e) => setSkillSearch(e.target.value)}
                          placeholder="Search skills from taxonomy…"
                          className="bg-input text-foreground w-full rounded-md px-3 py-2 text-sm outline-none placeholder:text-sm"
                        />
                        {skillSearch.length >= 1 && filteredSkills.length > 0 && (
                          <div className="bg-popover border-border absolute top-full z-50 mt-1 max-h-40 w-full overflow-y-auto rounded-lg border shadow-lg">
                            {filteredSkills.slice(0, 15).map((skill: SkillTiny) => (
                              <button
                                key={skill.id}
                                type="button"
                                onClick={() => addSkill(skill)}
                                className="hover:bg-accent text-foreground block w-full px-3 py-2 text-left text-sm transition-colors"
                              >
                                {skill.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <DialogFormActions
            submitText={isUpdate ? "Save Changes" : "Add Need"}
            disabled={form.formState.isSubmitting}
            loading={form.formState.isSubmitting}
            onCancel={() => onOpenChange(false)}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
