import type { ISODateString, UUID } from "../global"
import type { AttachmentOut, AttachmentCreate } from "../attachment"

type CertificationRequired = {
  title: string
  issuer: string
  issue_date: ISODateString
}

type CertificationOptional = {
  expiration_date?: ISODateString | null
  attachments?: AttachmentOut[]
}

type CertificationFields = CertificationRequired & CertificationOptional

export type Certification = CertificationFields & {
  id: UUID
  collaborator_id: UUID
}

export type CreateCertification = CertificationRequired & Omit<CertificationOptional, "attachments"> & { attachments?: AttachmentCreate[] }
export type UpdateCertification = Partial<CreateCertification>
