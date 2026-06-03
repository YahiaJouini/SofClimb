import z from "zod"

export const EducationSchema = z.object({
  degree: z.string().nonempty({ message: "Degree is required" }),
  institution: z.string().nonempty({ message: "Institution is required" }),
  start_date: z.string().nonempty({ message: "Start date is required" }),
  end_date: z.string().optional().nullable(),
  is_current: z.boolean().optional().nullable(),
  description: z.string().optional().nullable(),
})

export type EducationType = z.infer<typeof EducationSchema>

export const EDUCATION_INITIAL_VALUES: EducationType = {
  degree: "",
  institution: "",
  start_date: "",
  end_date: "",
  is_current: false,
  description: "",
}
