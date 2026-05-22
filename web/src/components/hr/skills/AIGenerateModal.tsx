import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Magicpen, Hashtag } from "iconsax-react"

import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import InputField from "@/components/global/InputField"
import { Form, FormField } from "@/components/ui/form"
import {
  AIGenerateSchema,
  AI_GENERATE_INITIAL_VALUES,
  type AIGenerateFormValues,
} from "@/schema/skill"

const FORMID = "ai-generate-form"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onGenerate: (domain: string, count: number) => void
  isLoading: boolean
}

export function AIGenerateModal({
  open,
  onOpenChange,
  onGenerate,
  isLoading,
}: Props) {
  const form = useForm<AIGenerateFormValues>({
    mode: "onSubmit",
    resolver: zodResolver(AIGenerateSchema),
    defaultValues: AI_GENERATE_INITIAL_VALUES,
  })

  useEffect(() => {
    if (open) form.reset(AI_GENERATE_INITIAL_VALUES)
  }, [open, form])

  const handleSubmit = (values: AIGenerateFormValues) => {
    onGenerate(values.domain.trim(), values.count)
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Generate Skills Cluster"
      description="Use AI to bulk-generate skills mapped to the current category taxonomy."
      className="max-w-lg lg:max-w-lg"
      footer={
        <DialogFormActions
          formId={FORMID}
          submitText="Generate"
          loading={isLoading}
          disabled={isLoading}
          onCancel={() => onOpenChange(false)}
        />
      }
    >
      <Form {...form}>
        <form
          id={FORMID}
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-5"
        >
          <FormField
            control={form.control}
            name="domain"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                label="Domain"
                placeholder="e.g. Frontend Architecture, Cloud DevOps, Data Engineering"
                icon={<Magicpen size="18" variant="Outline" color="currentColor" />}
                hasError={!!fieldState.error}
                disabled={isLoading}
              />
            )}
          />

          <FormField
            control={form.control}
            name="count"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                value={field.value}
                onChange={(val) => field.onChange(Number(val) || 1)}
                type="number"
                icon={<Hashtag size="18" variant="Outline" color="currentColor" />}
                label="Count"
                placeholder="10"
                hasError={!!fieldState.error}
                disabled={isLoading}
              />
            )}
          />
        </form>
      </Form>
    </BaseDialog>
  )
}
