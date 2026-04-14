import type { ApiResponse } from "./global"
import type { User } from "./user"

export type RequestOtp = {
  email: string
}

export type VerifyOtp = {
  email: string
  code: string
}

export type Token = {
  access_token: string
  user: User
}

export type AuthState = {
  accessToken: string | null
  user: User | null
  isInitialized: boolean
  setAuth: (auth: { accessToken: string; user: User }) => void
  clearAuth: () => void
  setInitialized: () => void
  logout: () => Promise<void>
}

export type AuthResponse = ApiResponse<Token>
