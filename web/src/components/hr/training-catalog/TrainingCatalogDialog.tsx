import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { Link1, Information, Teacher } from "iconsax-react"
import { X } from "lucide-react"

import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { PROFICIENCY_LEVELS, TRAINING_TYPE_LABELS } from "@/config/constants"
import { TrainingCatalogCreateSchema, type TrainingCatalogFormValues } from "@/schema/training-catalog"
import type {
  TrainingCatalogCreate,
  TrainingCatalogItem,
  TrainingCatalogUpdate,
  TrainingType,
} from "@/types/hr/training-catalog"
import type { BaseDialogProps } from "@/types/dialog"
import { AsyncSearchSelect } from "@/components/global/AsyncSearchSelect"
import type { Skill } from "@/types/skill"
import { useDebounce } from "@/hooks/use-debounce"
import { useQuery } from "@tanstack/react-query"
import { getSkillsCascadingSearch, skillKeys } from "@/api/skill"

type CreateProps = BaseDialogProps & {
  mode: "create"
  activeCategoryId: number
  /** Display name of the sidebar category — skills search is scoped to this branch. */
  activeCategoryLabel?: string
  onCreate: (payload: TrainingCatalogCreate) => Promise<unknown>
}

type UpdateProps = BaseDialogProps & {
  mode: "update"
  defaultValues: TrainingCatalogItem
  onUpdate: (payload: TrainingCatalogUpdate) => Promise<unknown>
}

type Props = CreateProps | UpdateProps

const FORM_ID = "training-catalog-form"

export function TrainingCatalogDialog(props: Props) {
  const { open, onOpenChange, mode } = props
  const isUpdate = mode === "update"

  const categoryId = isUpdate
    ? (props.defaultValues.category?.id ?? 0)
    : props.activeCategoryId

  const skillsParentCategoryId = categoryId
  const skillsCategoryLabel = isUpdate
    ? props.defaultValues.category?.name
    : props.activeCategoryLabel

  const [skillQuery, setSkillQuery] = useState("")
  const debouncedSkillQuery = useDebounce(skillQuery, 300)

  const form = useForm<TrainingCatalogFormValues>({
    resolver: zodResolver(TrainingCatalogCreateSchema) as any,
    defaultValues: {
      title: isUpdate ? props.defaultValues.title : "",
      description: isUpdate ? props.defaultValues.description ?? "" : "",
      url: isUpdate ? props.defaultValues.url ?? "" : "",
      training_type: isUpdate ? props.defaultValues.training_type : "EXTERNAL",
      category_id: categoryId,
      is_published: isUpdate ? props.defaultValues.is_published : false,
      skills: isUpdate
        ? props.defaultValues.skills.map((s) => ({
            skill_id: s.skill_id,
            skill_name: s.skill_name,
            proficiency_granted: s.proficiency_granted,
          }))
        : [],
    },
  })

  // Watch skills to render the list correctly
  const selectedSkills = form.watch("skills")

  const trimmedSkillQuery = debouncedSkillQuery.trim()
  const shouldFetchSkills =
    trimmedSkillQuery.length > 0 && skillsParentCategoryId > 0

  const { data: skillsData, isLoading: isSkillsLoading } = useQuery({
    queryKey: skillKeys.list({
      cascading: true,
      parentCategoryId: skillsParentCategoryId,
      search: trimmedSkillQuery,
      page: 1,
      size: 100,
    }),
    queryFn: () =>
      getSkillsCascadingSearch({
        parentCategoryId: skillsParentCategoryId,
        search: trimmedSkillQuery,
        page: 1,
        size: 100,
      }),
    enabled: shouldFetchSkills,
  })

  const availableSkills = (skillsData?.items ?? []).filter(
    (s) => !selectedSkills.some((sel) => sel.skill_id === s.id),
  )

  const addSkill = (skill: Skill) => {
    const currentSkills = form.getValues("skills")
    if (currentSkills.some((s) => s.skill_id === skill.id)) return

    form.setValue("skills", [
      ...currentSkills,
      {
        skill_id: skill.id,
        skill_name: skill.name,
        proficiency_granted: 1,
      },
    ], { shouldValidate: true, shouldDirty: true })

    setSkillQuery("")
  }

  const removeSkill = (skillId: number) => {
    const currentSkills = form.getValues("skills")
    form.setValue(
      "skills",
      currentSkills.filter((s) => s.skill_id !== skillId),
      { shouldValidate: true, shouldDirty: true }
    )
  }

  const updateProficiency = (skillId: number, level: number) => {
    const currentSkills = form.getValues("skills")
    form.setValue(
      "skills",
      currentSkills.map((s) =>
        s.skill_id === skillId ? { ...s, proficiency_granted: level } : s
      ),
      { shouldValidate: true, shouldDirty: true }
    )
  }

  const handleSubmit = async (values: TrainingCatalogFormValues) => {
    const toastId = toast.loading(
      isUpdate ? "Updating training…" : "Creating training…",
    )

    try {
      if (isUpdate) {
        await props.onUpdate({
          title: values.title,
          description: values.description || null,
          url: values.url || null,
          training_type: values.training_type as TrainingType,
          is_published: values.is_published,
          skills: values.skills,
        })
      } else {
        await props.onCreate({
          title: values.title,
          description: values.description || null,
          url: values.url || null,
          training_type: values.training_type as TrainingType,
          category_id: values.category_id,
          is_published: values.is_published,
          skills: values.skills,
        })
      }

      toast.success(isUpdate ? "Training updated!" : "Training created!", {
        id: toastId,
      })
      onOpenChange(false)
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Operation failed.", {
        id: toastId,
      })
    }
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isUpdate ? "Update Training" : "Create New Training"}
      description={
        isUpdate
          ? "Edit the training details and skill mappings."
          : "Define a new training item and map it to skills."
      }
      footer={
        <DialogFormActions
          formId={FORM_ID}
          submitText={isUpdate ? "Save Changes" : "Create Training"}
          disabled={form.formState.isSubmitting}
          loading={form.formState.isSubmitting}
          onCancel={() => onOpenChange(false)}
        />
      }
    >
      <Form {...form}>
        <form
          id={FORM_ID}
          onSubmit={form.handleSubmit(handleSubmit as any, () => {
            toast.error("Please fill the form correctly", {})
          })}
          className="flex min-h-0 flex-1 flex-col gap-6"
        >
          <div className="flex min-h-0 flex-1 flex-col gap-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control as any}
                name="title"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    label="Title"
                    placeholder="e.g. Advanced React Patterns"
                    icon={
                      <Teacher size="18" variant="Outline" color="currentColor" />
                    }
                    hasError={!!fieldState.error}
                  />
                )}
              />

              <FormField
                control={form.control as any}
                name="url"
                render={({ field, fieldState }) => (
                  <InputField
                    {...field}
                    label="URL (optional)"
                    value={field.value ?? ""}
                    placeholder="https://udemy.com/..."
                    icon={
                      <Link1 size="18" variant="Outline" color="currentColor" />
                    }
                    hasError={!!fieldState.error}
                  />
                )}
              />
            </div>

            <FormField
              control={form.control as any}
              name="description"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  value={field.value ?? ""}
                  label="Description"
                  placeholder="Brief overview of this training..."
                  isTextArea
                  rows={3}
                  hasError={!!fieldState.error}
                />
              )}
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control as any}
                name="training_type"
                render={({ field }) => (
                  <FormItem className="flex w-full flex-col gap-1.5 space-y-0">
                    <FormLabel className="text-foreground text-sm font-medium">
                      Training Type
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="form-control h-10 w-full px-3">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(TRAINING_TYPE_LABELS).map(
                          ([key, label]) => (
                            <SelectItem key={key} value={key}>
                              {label}
                            </SelectItem>
                          ),
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control as any}
                name="is_published"
                render={({ field }) => (
                  <FormItem className="flex w-full flex-col gap-1.5 space-y-0">
                    <FormLabel className="text-foreground text-sm font-medium">
                      Visibility
                    </FormLabel>
                    <Select
                      onValueChange={(val) =>
                        field.onChange(val === "published")
                      }
                      defaultValue={field.value ? "published" : "draft"}
                    >
                      <FormControl>
                        <SelectTrigger className="form-control h-10 w-full px-3">
                          <SelectValue placeholder="Select visibility" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* ── Skill Mappings ───────────────────────────────── */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <Label className="text-foreground text-sm font-medium">
                  Skills Granted on Completion
                </Label>
                <span className="text-muted-foreground text-xs">
                  {selectedSkills.length} skill(s) mapped
                </span>
              </div>

              <div className="bg-primary/5 border-primary/15 flex gap-3 rounded-lg border px-4 py-3">
                <Information
                  size="18"
                  variant="Bold"
                  color="currentColor"
                  className="text-primary mt-0.5 shrink-0"
                />
                <div className="min-w-0 space-y-1">
                  <p className="text-foreground text-sm font-medium">
                    Skills are scoped to your selected category
                  </p>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    {skillsCategoryLabel ? (
                      <>
                        Only skills under{" "}
                        <span className="text-foreground font-medium">
                          {skillsCategoryLabel}
                        </span>{" "}
                        (and its subcategories) can be mapped. This matches the
                        category you selected in the page sidebar.
                      </>
                    ) : (
                      <>
                        Only skills under the current page category (and its
                        subcategories) can be mapped.
                      </>
                    )}
                  </p>
                </div>
              </div>

              <AsyncSearchSelect<Skill>
                value={null}
                onSelect={(skill) => {
                  if (skill) addSkill(skill)
                }}
                items={availableSkills}
                isLoading={isSkillsLoading}
                searchQuery={skillQuery}
                onSearchChange={setSkillQuery}
                getOptionValue={(s) => String(s.id)}
                placeholder="Search skills to add…"
                renderSelected={() => null}
                renderItem={(s) => <span className="text-sm">{s.name}</span>}
              />

            {selectedSkills.length > 0 && (
              <div className="flex flex-col gap-2 rounded-lg border border-dashed p-3">
                {selectedSkills.map((skill) => (
                  <div
                    key={skill.skill_id}
                    className="bg-muted/50 flex items-center justify-between gap-3 rounded-md px-3 py-2"
                  >
                    <span className="text-foreground text-sm font-medium">
                      {skill.skill_name}
                    </span>

                    <div className="flex items-center gap-2">
                      <Select
                        value={String(skill.proficiency_granted)}
                        onValueChange={(v) => updateProficiency(skill.skill_id, Number(v))}
                      >
                        <SelectTrigger className="form-control h-8 w-32 px-3 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(PROFICIENCY_LEVELS).map(([level, label]) => (
                            <SelectItem key={level} value={level} className="text-xs">
                              {level} — {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:bg-destructive/10 h-8 w-8"
                        onClick={() => removeSkill(skill.skill_id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedSkills.length === 0 && (
              <div className="bg-muted/30 flex items-center gap-2 rounded-lg border border-dashed p-3">
                <Information size="16" variant="Outline" color="currentColor" className="text-muted-foreground" />
                <span className="text-muted-foreground text-xs">
                  No skills mapped yet. Add skills that will be granted when this training is completed.
                </span>
              </div>
            )}
            </div>
          </div>
        </form>
      </Form>
    </BaseDialog>
  )
}
