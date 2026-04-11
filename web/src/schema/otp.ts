import { z } from "zod"

export const RequestOtpSchema = z.object({
  email: z
    .email("Invalid email address")
    .regex(
      /@(sofrecom\.tn|sofrecom\.com|orange\.com|gmail\.com)$/,
      "Must be a corporate domain (@sofrecom.tn, @sofrecom.com, @orange.com) or @gmail.com for testing",
    ),
})

export type RequestOtpType = z.infer<typeof RequestOtpSchema>

export const VerifyOtpSchema = z.object({
  email: z.email("Invalid email address"),
  code: z.string().length(6, "Verification code must be 6 digits"),
})

export type VerifyOtpType = z.infer<typeof VerifyOtpSchema>
