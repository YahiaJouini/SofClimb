import { z } from "zod"

export const ProjectSchema = z.object({
  name: z.string().nonempty({ message: "Project name is required" }),
  description: z.string().optional(),
  start_date: z.string().nonempty({ message: "Start date is required" }),
  end_date: z.string().optional(),
  lead_id: z
    .string()
    .min(1, "A project lead is required")
    .uuid("Invalid lead ID"),
})

export type ProjectType = z.infer<typeof ProjectSchema>

export const PROJECT_INITIAL_VALUES: ProjectType = {
  name: "",
  description: "",
  start_date: "",
  end_date: "",
  lead_id: "",
}

export const RoleSchema = z.object({
  title: z.string().min(1, "Role title is required"),
  description: z.string().optional().or(z.literal("")),
  start_date: z.string().min(1, "Start date is required"),
  end_date: z.string().optional().or(z.literal("")),
  hours_per_week: z.coerce
    .number({ error: "Must be a number" })
    .int()
    .min(1, "Min 1 hour")
    .max(40, "Max 40 hours"),
  headcount: z.coerce
    .number({ error: "Must be a number" })
    .int()
    .min(1, "Min 1 slot")
    .max(5, "Max 5 slots"),
  skill_ids: z.array(z.number()).min(1, "At least one skill is required"),
})

export type RoleType = z.infer<typeof RoleSchema>

export const ROLE_INITIAL_VALUES: RoleType = {
  title: "",
  description: "",
  start_date: "",
  end_date: "",
  hours_per_week: 0,
  headcount: 1,
  skill_ids: [],
}
