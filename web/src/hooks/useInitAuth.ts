// hooks/useInitAuth.ts
import axios from "axios"
import { useEffect } from "react"
import { useAuthStore } from "@/store/auth"
import { ENV } from "@/config/env"
import type { TokenResponse } from "@/types/global"

export function useInitAuth() {
  const { setAccessToken, setInitialized } = useAuthStore()

  useEffect(() => {
    axios
      .post<TokenResponse>(
        `${ENV.API_URL}/token`,
        {},
        { withCredentials: true },
      )
      .then(({ data: res }) => setAccessToken(res.data.access_token))
      .catch(() => setAccessToken(null)) // no valid cookie, not logged in
      .finally(() => setInitialized())
  }, [])
}
