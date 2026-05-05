import z from "zod"

export const EducationSchema = z.object({
  degree: z.string().nonempty({ message: "Degree is required" }),
  institution: z.string().nonempty({ message: "Institution is required" }),
  start_date: z.string().nonempty({ message: "Start date is required" }),
  end_date: z.string().optional(),
  is_current: z.boolean().optional(),
  description: z.string().optional(),
  reference_url: z.url({ message: "Enter a valid URL" }).optional().or(z.literal("")),
  document_url: z.url({ message: "Enter a valid URL" }).optional().or(z.literal("")),
})

export type EducationType = z.infer<typeof EducationSchema>

export const EDUCATION_INITIAL_VALUES: EducationType = {
  degree: "",
  institution: "",
  start_date: "",
  end_date: "",
  is_current: false,
  description: "",
  reference_url: "",
  document_url: "",
}
