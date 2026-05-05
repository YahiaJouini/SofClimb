import { uploadFile } from "@/lib/upload"
import type { AttachmentCreate, PendingAttachment } from "@/types/attachment"

export function useAttachmentsUpload() {
  const processAttachments = async (
    pendingAttachments: PendingAttachment[] | undefined | null,
  ): Promise<AttachmentCreate[]> => {
    if (!pendingAttachments || pendingAttachments.length === 0) {
      return []
    }

    const finalAttachments: AttachmentCreate[] = []
    const uploadPromises: Promise<AttachmentCreate>[] = []

    for (const item of pendingAttachments) {
      if (item.state === "EXISTING") {
        finalAttachments.push({
          type: item.data.type,
          url: item.data.url,
          title: item.data.title,
          file_name: item.data.file_name,
          file_size: item.data.file_size,
          mime_type: item.data.mime_type,
        })
      } else if (item.state === "NEW_LINK") {
        finalAttachments.push({
          type: "LINK",
          url: item.url,
          title: item.title,
          file_name: null,
          file_size: null,
          mime_type: null,
        })
      } else if (item.state === "NEW_FILE") {
        // Queue the file for upload
        const uploadTask = async () => {
          const url = await uploadFile(item.file)
          return {
            type: "FILE" as const,
            url: url,
            title: null,
            file_name: item.file.name,
            file_size: item.file.size,
            mime_type: item.file.type,
          }
        }
        uploadPromises.push(uploadTask())
      }
    }

    // Wait for all queued files to upload
    if (uploadPromises.length > 0) {
      const uploadedFiles = await Promise.all(uploadPromises)
      finalAttachments.push(...uploadedFiles)
    }

    return finalAttachments
  }

  return { processAttachments }
}
