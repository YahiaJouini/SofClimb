import type { ApiResponse } from "./global"
import type { User } from "./user"

export type Login = {
  email: string
  password: string
}

export type Register = Login & {
  first_name: string
  last_name: string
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
  logout: () => void
}

export type AuthResponse = ApiResponse<Token>
