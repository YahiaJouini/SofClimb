import { ENV } from "@/config/env"

const BASE = ENV.BACKEND_URL.replace(/\/+$/, "")

/**
 * Resolves a relative file path (from the backend) to a full URL.
 * Returns undefined if path is null/undefined.
 */
export function getFileUrl(
  path: string | null | undefined,
): string | undefined {
  if (!path) return undefined
  if (
    path.startsWith("http") ||
    path.startsWith("blob:") ||
    path.startsWith("data:")
  )
    return path
  const normalized = path.startsWith("/") ? path : `/${path}`
  return `${BASE}${normalized}`
}
