import type { ApiResponse } from "./global"
import type { User } from "./user"

type Credentials = {
  email: string
  password: string
}

export type Login = Credentials

export type Register = Credentials & {
  first_name: string
  last_name: string
}

export type RefreshToken = Record<string, never>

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
  logout: () => void
}

export type AuthResponse = ApiResponse<Token>
