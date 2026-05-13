import { z } from "zod"

/** Collaborator "request a skill" dialog — submitted as `skill_name` to the API. */
export const collaboratorSkillRequestFormSchema = z.object({
  skill_name: z
    .string()
    .trim()
    .min(1, "Enter a skill name")
    .max(255, "Skill name is too long"),
})

export type CollaboratorSkillRequestFormValues = z.infer<
  typeof collaboratorSkillRequestFormSchema
>
