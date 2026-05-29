import { z } from "zod"

export const userFormSchema = z.object({
  email: z.string().email("Invalid email address"),
  system_role: z.enum(["ADMIN", "TALENT_MANAGER", "COLLABORATOR"], {
    message: "Role is required",
  }),
  department_id: z.coerce.number().nullable().default(null),
  job_position_id: z.coerce.number().nullable().default(null),
})

export type UserFormValues = z.infer<typeof userFormSchema>
