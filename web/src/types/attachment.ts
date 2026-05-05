export type AttachmentType = "FILE" | "LINK"

export interface AttachmentOut {
  id: string
  type: AttachmentType
  url: string
  title: string | null
  file_name: string | null
  file_size: number | null
  mime_type: string | null
}

export interface AttachmentCreate {
  type: AttachmentType
  url: string
  title: string | null
  file_name: string | null
  file_size: number | null
  mime_type: string | null
}

// Mixed form state used in the UI before submission
export type PendingAttachment = 
  | { state: "EXISTING"; data: AttachmentOut }
  | { state: "NEW_LINK"; url: string; title: string }
  | { state: "NEW_FILE"; file: File; id: string } // Using id (e.g. crypto.randomUUID()) for unique React keys
