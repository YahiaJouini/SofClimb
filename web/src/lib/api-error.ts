import axios from "axios"

export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function readStringField(obj: Record<string, unknown>, key: string): string | undefined {
  const v = obj[key]
  return typeof v === "string" && v.length > 0 ? v : undefined
}

/**
 * Reads a user-facing message from an API error response (FastAPI `ResponseSchema` or `detail`).
 */
export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (!axios.isAxiosError(err)) return fallback
  const data: unknown = err.response?.data
  if (!isPlainRecord(data)) return fallback
  return (
    readStringField(data, "message") ??
    readStringField(data, "detail") ??
    fallback
  )
}
