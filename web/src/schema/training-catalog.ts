import { z } from "zod"

export const TrainingCatalogSkillSchema = z.object({
  skill_id: z.number().int().positive(),
  skill_name: z.string(),
  proficiency_granted: z.number().int().min(1).max(5),
})

export const TrainingCatalogCreateSchema = z.object({
  title: z.string().min(2, "Title is required").max(255),
  description: z.string().optional().nullable(),
  url: z.string().url("Must be a valid URL").optional().nullable().or(z.literal("")),
  training_type: z.enum(["INTERNAL", "EXTERNAL", "CERTIFICATION", "WORKSHOP"]),
  category_id: z.number().int().positive("Category is required"),
  is_published: z.boolean().default(false),
  skills: z.array(TrainingCatalogSkillSchema).default([]),
})

export type TrainingCatalogFormValues = z.infer<typeof TrainingCatalogCreateSchema>

export const VerificationReviewSchema = z
  .object({
    action: z.enum(["APPROVE", "REJECT"]),
    rejection_reason: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.action === "REJECT" && (!data.rejection_reason || data.rejection_reason.trim() === "")) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Reason is required when rejecting",
        path: ["rejection_reason"],
      })
    }
  })

export type VerificationReviewFormValues = z.infer<typeof VerificationReviewSchema>

export const SubmitCompletionSchema = z.object({
  file: z
    .any()
    .refine((file) => file instanceof File, "Certificate file is required")
    .refine((file) => file && file.size <= 5 * 1024 * 1024, "File size must be less than 5MB"),
})

export type SubmitCompletionFormValues = z.infer<typeof SubmitCompletionSchema>
