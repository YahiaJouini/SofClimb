import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  ArrowLeft2,
  CloseCircle,
  Import,
  InfoCircle,
  Magicpen,
  Trash,
} from "iconsax-react"
import { toast } from "react-hot-toast"

import { BaseDialog } from "@/components/global/BaseDialog"
import InputField from "@/components/global/InputField"
import Loader from "@/components/svg/Loader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Form, FormField } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import {
  useAIGenerateSkills,
  useBulkCreateSkills,
} from "@/hooks/mutations/talent-manager/useAIGenerateMutations"
import { generateSlug } from "@/lib/helpers"
import { cn } from "@/lib/utils"
import {
  AIGenerateSchema,
  AI_GENERATE_INITIAL_VALUES,
  type AIGenerateFormValues,
} from "@/schema/skill"
import type { SkillCreate } from "@/types/talent-manager/skill"

// ── Constants ─────────────────────────────────────────────────────────────────

const FORM_ID = "ai-configure-form"
const COUNT_MIN = 1
const COUNT_MAX = 15

// ── Internal Types ────────────────────────────────────────────────────────────

type Phase = "configure" | "review"

type ReviewItem = {
  id: string
  name: string
  slug: string
  category_id: number
  category_name: string
  justification: string
}

// ── Props ─────────────────────────────────────────────────────────────────────

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  categoryId: number | null
  categoryName: string | null
}

// ── Component ─────────────────────────────────────────────────────────────────

export function AIGenerateModal({
  open,
  onOpenChange,
  categoryId,
  categoryName,
}: Props) {
  const [phase, setPhase] = useState<Phase>("configure")
  const [items, setItems] = useState<ReviewItem[]>([])

  const { mutateAsync: aiGenerate, isPending: isGenerating } =
    useAIGenerateSkills()
  const { mutateAsync: bulkCreate, isPending: isCommitting } =
    useBulkCreateSkills()

  const form = useForm<AIGenerateFormValues>({
    mode: "onChange",
    resolver: zodResolver(AIGenerateSchema),
    defaultValues: AI_GENERATE_INITIAL_VALUES,
  })

  useEffect(() => {
    if (open) {
      form.reset(AI_GENERATE_INITIAL_VALUES)
      setPhase("configure")
      setItems([])
    }
  }, [open, form])

  const handleOpenChange = (next: boolean) => {
    if (!next && (isGenerating || isCommitting)) return
    onOpenChange(next)
  }

  // ── Phase 1: Generate ──────────────────────────────────────────────────────

  const handleGenerate = async (values: AIGenerateFormValues) => {
    try {
      const result = await aiGenerate({
        category_id: categoryId!,
        count: values.count,
        description: values.description?.trim() || null,
      })

      if (result.generated.length === 0) {
        toast(
          `All ${result.discarded_count} generated skills already exist in the database.`,
        )
        return
      }

      setItems(
        result.generated.map((g) => ({
          id: crypto.randomUUID(),
          name: g.name,
          slug: generateSlug(g.name),
          category_id: g.category_id,
          category_name: g.category_name,
          justification: g.justification,
        })),
      )
      setPhase("review")

      if (result.discarded_count > 0) {
        toast(
          `${result.discarded_count} duplicate(s) were automatically filtered out.`,
        )
      }
    } catch {
      toast.error("AI generation failed. Please try again.")
    }
  }

  // ── Phase 2: Review ────────────────────────────────────────────────────────

  const handleRename = (id: string, name: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, name, slug: generateSlug(name) } : item,
      ),
    )
  }

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const handleCommit = async () => {
    const valid = items.filter((item) => item.name.trim().length >= 2)
    if (valid.length === 0) {
      toast.error(
        "No valid skills to commit. Names must be at least 2 characters.",
      )
      return
    }

    const payload: SkillCreate[] = valid.map((item) => ({
      name: item.name.trim(),
      slug: generateSlug(item.name.trim()),
      category_id: item.category_id,
    }))

    try {
      const result = await bulkCreate({ skills: payload })

      if (result.created.length > 0) {
        toast.success(
          `${result.created.length} skill(s) added to the master list.`,
        )
      }
      if (result.failed.length > 0) {
        toast.error(
          `${result.failed.length} failed: ${result.failed.map((f) => f.name).join(", ")}`,
        )
      }

      onOpenChange(false)
    } catch {
      toast.error("Commit failed. Please try again.")
    }
  }

  // ── Derived ────────────────────────────────────────────────────────────────

  const isConfigurePhase = phase === "configure"
  const validItemCount = items.filter((i) => i.name.trim().length >= 2).length

  const dialogTitle = isConfigurePhase
    ? "Generate Skills Cluster"
    : "Review & Commit Skills"

  const dialogDescription = isConfigurePhase
    ? "AI will generate professional skills scoped to the selected category."
    : `${items.length} skill${items.length !== 1 ? "s" : ""} generated${categoryName ? ` for "${categoryName}"` : ""}. Edit or remove suggestions before committing.`

  // ── Footer ─────────────────────────────────────────────────────────────────

  const configureFooter = (
    <>
      <Button
        variant="outline"
        onClick={() => handleOpenChange(false)}
        disabled={isGenerating}
      >
        <CloseCircle variant="Outline" color="currentColor" />
        Cancel
      </Button>
      <Button
        form={FORM_ID}
        type="submit"
        disabled={isGenerating || !categoryId || !form.formState.isValid}
        className="relative"
      >
        <div
          className={cn(
            "flex items-center gap-2 transition-opacity",
            isGenerating && "invisible",
          )}
        >
          <Magicpen variant="Outline" color="currentColor" />
          <span className="font-semibold">Generate Skills</span>
        </div>
        {isGenerating && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader />
          </div>
        )}
      </Button>
    </>
  )

  const reviewFooter = (
    <>
      <Button
        variant="outline"
        onClick={() => setPhase("configure")}
        disabled={isCommitting}
      >
        <ArrowLeft2 variant="Outline" color="currentColor" />
        Back
      </Button>
      <Button
        onClick={handleCommit}
        disabled={isCommitting || validItemCount === 0}
        className="relative"
      >
        <div
          className={cn(
            "flex items-center gap-2 transition-opacity",
            isCommitting && "invisible",
          )}
        >
          <Import variant="Outline" color="currentColor" />
          <span className="font-semibold">
            Commit {validItemCount > 0 ? `${validItemCount} ` : ""}to Master
            List
          </span>
        </div>
        {isCommitting && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader />
          </div>
        )}
      </Button>
    </>
  )

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <BaseDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={dialogTitle}
      description={dialogDescription}
      className="max-w-lg lg:max-w-xl"
      onInteractOutside={(e) => {
        if (isGenerating || isCommitting) e.preventDefault()
      }}
      footer={isConfigurePhase ? configureFooter : reviewFooter}
    >
      {isConfigurePhase ? (
        <Form {...form}>
          <form
            id={FORM_ID}
            onSubmit={form.handleSubmit(handleGenerate)}
            className="flex flex-col gap-6"
          >
            {/* No-category notice */}
            {!categoryId && (
              <div className="bg-muted/50 border-border flex items-start gap-3 rounded-lg border p-3.5">
                <InfoCircle
                  size="16"
                  variant="Outline"
                  color="currentColor"
                  className="text-muted-foreground mt-0.5 shrink-0"
                />
                <p className="text-muted-foreground text-sm">
                  Select a category from the sidebar to enable generation.
                </p>
              </div>
            )}

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  value={field.value ?? ""}
                  label="Prompt Guidance (optional)"
                  placeholder="e.g. Focus on state management and reactive data patterns"
                  icon={
                    <Magicpen
                      size="18"
                      variant="Outline"
                      color="currentColor"
                    />
                  }
                  hasError={!!fieldState.error}
                  disabled={isGenerating}
                  isTextArea
                  rows={3}
                />
              )}
            />

            {/* Count Slider */}
            <FormField
              control={form.control}
              name="count"
              render={({ field }) => (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-foreground text-sm font-medium">
                      Number of Skills
                    </span>
                    <Badge
                      variant="secondary"
                      className="font-mono tabular-nums"
                    >
                      {field.value}
                    </Badge>
                  </div>
                  <Slider
                    min={COUNT_MIN}
                    max={COUNT_MAX}
                    step={1}
                    value={[field.value]}
                    onValueChange={([val]) => field.onChange(val)}
                    disabled={isGenerating}
                  />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground text-xs">
                      {COUNT_MIN}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {COUNT_MAX}
                    </span>
                  </div>
                </div>
              )}
            />
          </form>
        </Form>
      ) : (
        <div className="flex flex-col gap-2.5">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-muted-foreground text-sm">
                All skills removed. Go back to regenerate.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="border-border bg-card hover:border-primary/40 group flex flex-col gap-2 rounded-lg border p-3.5 transition-colors"
              >
                {/* Top row: category tag + delete */}
                <div className="flex items-center justify-between gap-2">
                  <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[11px] font-medium">
                    {item.category_name}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="text-muted-foreground hover:text-destructive -mr-1 rounded-md p-1 transition-colors"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash size="14" variant="Outline" color="currentColor" />
                  </button>
                </div>

                {/* Editable name */}
                <Input
                  value={item.name}
                  onChange={(e) => handleRename(item.id, e.target.value)}
                  className="h-8 text-sm font-medium"
                  aria-label="Skill name"
                />

                {/* Justification */}
                <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
                  {item.justification}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </BaseDialog>
  )
}
