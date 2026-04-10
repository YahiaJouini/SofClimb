import z from "zod"

export const CertificationSchema = z.object({
  title: z.string().nonempty({ message: "Title is required" }),
  issuer: z.string().nonempty({ message: "Issuer is required" }),
  issue_date: z.string().nonempty({ message: "Issue date is required" }),
  expiration_date: z.string().optional(),
  credential_url: z
    .url({ message: "Enter a valid URL" })
    .optional()
    .or(z.literal("")),
  document_url: z
    .url({ message: "Enter a valid URL" })
    .optional()
    .or(z.literal("")),
})

export type CertificationType = z.infer<typeof CertificationSchema>

export const CERTIFICATION_INITIAL_VALUES: CertificationType = {
  title: "",
  issuer: "",
  issue_date: "",
  expiration_date: "",
  credential_url: "",
  document_url: "",
}
