import { z } from "zod"

export const departmentSchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
})

export type DepartmentFormValues = z.infer<typeof departmentSchema>
