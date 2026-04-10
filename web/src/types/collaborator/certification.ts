import type { ISODateString, UUID } from "../global"

type CertificationRequired = {
  title: string
  issuer: string
  issue_date: ISODateString
}

type CertificationOptional = {
  expiration_date?: ISODateString
  credential_url?: string
  document_url?: string
}

type CertificationFields = CertificationRequired & CertificationOptional

export type Certification = CertificationFields & {
  id: UUID
  collaborator_id: UUID
}

export type CreateCertification = CertificationRequired & CertificationOptional
export type UpdateCertification = Partial<CreateCertification>
