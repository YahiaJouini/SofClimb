import { useAuthStore } from "@/store/auth"
import { ENV } from "@/config/env"
import type { AuthResponse } from "@/types/auth"
import axios from "axios" 

export const authClient = axios.create({
  baseURL: ENV.API_URL,
  withCredentials: true,
})

export const apiClient = axios.create({
  baseURL: ENV.API_URL,
  withCredentials: true,
})

let refreshPromise: Promise<string> | null = null

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      try {
        if (!refreshPromise) {
          refreshPromise = authClient
            .post<AuthResponse>("/auth/token", {})
            .then(({ data: res }) => {
              useAuthStore.getState().setAuth({
                accessToken: res.data.access_token,
                user: res.data.user,
              })
              return res.data.access_token
            })
            .finally(() => {
              refreshPromise = null
            })
        }
        const newToken = await refreshPromise
        originalRequest.headers["Authorization"] = `Bearer ${newToken}`
        return apiClient(originalRequest)
      } catch (err) {
        useAuthStore.getState().clearAuth()
        return Promise.reject(err)
      }
    }
    return Promise.reject(error)
  },
)

export default apiClient
