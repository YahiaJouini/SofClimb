import type { ApiResponse } from "@/types/global"

export const extractData = <T>(res: ApiResponse<T>): T => res.data

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  })
}

export function cleanEmptyStrings<T extends Record<string, any>>(obj: T): T {
  const result: Record<string, any> = { ...obj }
  Object.keys(result).forEach((key) => {
    if (result[key] === "") {
      result[key] = null
    }
  })
  return result as T
}

export function generateSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD") // Decompose accented characters
    .replace(/[\u0300-\u036f]/g, "") // Strip accents
    .replace(/[^a-z0-9\s-]/g, "") // Remove everything except alphanumeric, spaces, and hyphens
    .trim()
    .replace(/\s+/g, "-") // Convert spaces to hyphens
    .replace(/-+/g, "-") // Collapse multiple consecutive hyphens into one
}
