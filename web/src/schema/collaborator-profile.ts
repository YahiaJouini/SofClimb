import z from "zod"

export const CollaboratorProfileSchema = z.object({
  bio: z.string().optional().or(z.literal("")),
  years_of_experience: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine(
      (val) => !val || (!isNaN(Number(val)) && Number(val) >= 0 && Number.isInteger(Number(val))),
      { message: "Must be a non-negative whole number" },
    ),
})

export type CollaboratorProfileSchemaType = z.infer<
  typeof CollaboratorProfileSchema
>

export const COLLABORATOR_PROFILE_INITIAL_VALUES: CollaboratorProfileSchemaType =
  {
    bio: "",
    years_of_experience: "",
  }
