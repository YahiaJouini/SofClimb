import { z } from "zod"

export const ProjectSchema = z.object({
  name: z.string().nonempty({ message: "Project name is required" }),
  description: z.string().optional(),
  start_date: z.string().nonempty({ message: "Start date is required" }),
  end_date: z.string().optional(),
  lead_id: z.string().uuid("A project lead is required"),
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
  title: z.string().nonempty({ message: "Role title is required" }),
  description: z.string().optional(),
  start_date: z.string().nonempty({ message: "Start date is required" }),
  end_date: z.string().optional(),
  hours_per_week: z.coerce.number().int().min(1).max(40),
  skill_ids: z.array(z.number()).min(1, "At least one skill is required"),
})

export type RoleType = z.infer<typeof RoleSchema>

export const ROLE_INITIAL_VALUES: RoleType = {
  title: "",
  description: "",
  start_date: "",
  end_date: "",
  hours_per_week: "" as unknown as number,
  skill_ids: [],
}
