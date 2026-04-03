import axios from "axios"
import { useEffect } from "react"
import { useAuthStore } from "@/store/auth"
import { ENV } from "@/config/env"
import type { AuthResponse } from "@/types/auth"

export function useInitAuth() {
  const { setAuth, clearAuth, setInitialized } = useAuthStore()

  useEffect(() => {
    axios
      .post<AuthResponse>(`${ENV.API_URL}/token`, {}, { withCredentials: true })
      .then(({ data: res }) =>
        setAuth({ accessToken: res.data.access_token, user: res.data.user }),
      )
      .catch(() => clearAuth())
      .finally(() => setInitialized())
  }, [])
}
