// src/config/env.ts
const env = import.meta.env

if (!env.VITE_API_URL) {
  throw new Error("Missing VITE_API_URL")
}

if (!env.VITE_BACKEND_URL) {
  throw new Error("Missing VITE_BACKEND_URL")
}

export const ENV = {
  API_URL: env.VITE_API_URL,
  BACKEND_URL: env.VITE_BACKEND_URL,
} as const
