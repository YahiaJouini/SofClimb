import { useMutation } from "@tanstack/react-query"
import { parseCv } from "@/api/collaborator/cv-parse"
import type { CVParseResult } from "@/types/cv-parse"

export function useCvParseMutation() {
  return useMutation<CVParseResult, Error, { file: File; signal?: AbortSignal; sections?: string[] }>({
    mutationFn: ({ file, signal, sections }) => parseCv(file, signal, sections),
  })
}
