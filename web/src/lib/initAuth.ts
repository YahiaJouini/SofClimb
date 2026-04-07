import axios from "axios"
import { useAuthStore } from "@/store/auth"
import { ENV } from "@/config/env"
import type { AuthResponse } from "@/types/auth"

export async function initAuth() {
  const { setAuth, clearAuth } = useAuthStore.getState()
  try {
    const { data: res } = await axios.post<AuthResponse>(
      `${ENV.API_URL}/auth/token`,
      {},
      { withCredentials: true },
    )
    setAuth({ accessToken: res.data.access_token, user: res.data.user })
  } catch {
    clearAuth()
  }
}
