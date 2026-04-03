import type { ApiResponse } from "./global"
import type { User } from "./user"

export type AuthState = {
  accessToken: string | null
  user: User | null
  isInitialized: boolean
  setAuth: (auth: { accessToken: string; user: User }) => void
  clearAuth: () => void
  setInitialized: () => void
  logout: () => void
}

export type AuthResponse = ApiResponse<{
  access_token: string
  user: User
}>
