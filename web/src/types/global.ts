export type ApiResponse<T = any> = {
  success: boolean
  message: string
  data: T
}

export type TokenResponse = ApiResponse<{ access_token: string }>
