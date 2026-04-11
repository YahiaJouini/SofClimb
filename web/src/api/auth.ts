import { authClient } from "@/lib/axios"
import type { AuthResponse } from "@/types/auth"

export const authApi = {
  requestOtp: async (email: string) => {
    return await authClient.post("/auth/otp/request", { email })
  },
  verifyOtp: async (email: string, code: string) => {
    return await authClient.post<AuthResponse>("/auth/otp/verify", {
      email,
      code,
    })
  },
}
