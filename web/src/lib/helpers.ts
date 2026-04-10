import type { ApiResponse } from "@/types/global"

export const extractData = <T>(res: ApiResponse<T>): T => res.data

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  })
}

export function cleanEmptyStrings<T extends Record<string, any>>(obj: T): T {
  const result = { ...obj }
  Object.keys(result).forEach((key) => {
    if (result[key] === "") {
      delete result[key]
    }
  })
  return result
}
