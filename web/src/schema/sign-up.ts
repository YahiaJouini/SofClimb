import z from "zod"

export const SignUpSchema = z.object({
  first_name: z.string().min(3, {
    message: "First name must be at least 3 characters long",
  }),
  last_name: z.string().min(3, {
    message: "Last name must be at least 3 characters long",
  }),
  email: z.email({
    message: "Please enter a valid email address",
  }),
  password: z.string().min(6, {
    message: "Password must be at least 6 characters long",
  }),
})

export type SignUpType = z.infer<typeof SignUpSchema>

export const INITIAL_VALUES: SignUpType = {
  first_name: "",
  last_name: "",
  email: "",
  password: "",
}
