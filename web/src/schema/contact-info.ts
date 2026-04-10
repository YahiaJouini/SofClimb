import z from "zod"

export const ContactInfoSchema = z.object({
  phone_number: z.string().optional().or(z.literal("")),
  linkedin_url: z
    .url({ message: "Enter a valid URL" })
    .optional()
    .or(z.literal("")),
  github_url: z
    .url({ message: "Enter a valid URL" })
    .optional()
    .or(z.literal("")),
  street: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  country: z.string().optional().or(z.literal("")),
})

export type ContactInfoSchemaType = z.infer<typeof ContactInfoSchema>

export const CONTACT_INFO_INITIAL_VALUES: ContactInfoSchemaType = {
  phone_number: "",
  linkedin_url: "",
  github_url: "",
  street: "",
  city: "",
  country: "",
}
