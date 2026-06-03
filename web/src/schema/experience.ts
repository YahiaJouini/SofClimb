import z from "zod"

export const ExperienceSchema = z.object({
  role: z.string().nonempty({ message: "Role is required" }),
  company: z.string().nonempty({ message: "Company is required" }),
  start_date: z.string().nonempty({ message: "Start date is required" }),
  end_date: z.string().optional().nullable(),
  is_current: z.boolean().optional().nullable(),
  description: z.string().optional().nullable(),
  company_address: z.string().optional().nullable(),
  company_website: z
    .url({ message: "Enter a valid URL" })
    .optional()
    .or(z.literal(""))
    .nullable(),
})

export type ExperienceType = z.infer<typeof ExperienceSchema>

export const INITIAL_VALUES: ExperienceType = {
  role: "",
  company: "",
  start_date: "",
  end_date: "",
  is_current: false,
  description: "",
  company_address: "",
  company_website: "",
}
