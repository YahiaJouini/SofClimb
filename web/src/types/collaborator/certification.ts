import type { ISODateString, Optional, UUID } from "../global"

type CertificationFields = {
  title: string
  issuer: string
  issue_date: ISODateString
  expiration_date: Optional<ISODateString>
  credential_url: Optional<string>
  document_url: Optional<string>
}

export type Certification = CertificationFields & {
  id: UUID
  collaborator_id: UUID
}

export type CreateCertification = Omit<
  CertificationFields,
  "expiration_date" | "credential_url" | "document_url"
> & {
  expiration_date?: Optional<ISODateString>
  credential_url?: Optional<string>
  document_url?: Optional<string>
}

export type UpdateCertification = Partial<CreateCertification>

export type Certifications = Certification[]
export type DeleteCertification = null