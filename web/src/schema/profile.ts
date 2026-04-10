import z from "zod"

export const ProfileSchema = z.object({
  first_name: z.string().nonempty({ message: "First name is required" }),
  last_name: z.string().nonempty({ message: "Last name is required" }),
})

export type ProfileSchemaType = z.infer<typeof ProfileSchema>

export const PROFILE_INITIAL_VALUES: ProfileSchemaType = {
  first_name: "",
  last_name: "",
}
