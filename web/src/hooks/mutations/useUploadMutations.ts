import { useMutation } from "@tanstack/react-query"
import { uploadFile } from "@/lib/upload"

export function useUploadMedia() {
  return useMutation({
    mutationFn: uploadFile,
  })
}
