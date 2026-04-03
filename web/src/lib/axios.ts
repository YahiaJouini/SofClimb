// lib/axios.ts
import axios from "axios"
import { useAuthStore } from "@/store/auth"
import { ENV } from "@/config/env"
import type { TokenResponse } from "@/types/global"

const axiosInstance = axios.create({
  baseURL: ENV.API_URL,
  withCredentials: true,
})

let refreshPromise: Promise<string> | null = null

axiosInstance.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`
  }
  return config
})

axiosInstance.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        // if a refresh is already in flight, wait for it instead of firing another
        if (!refreshPromise) {
          // plain axios instance to avoid recursive 401 loop
          refreshPromise = axios
            .post<TokenResponse>(
              `${ENV.API_URL}/token`,
              {},
              { withCredentials: true },
            )
            .then(({ data: res }) => {
              useAuthStore.getState().setAccessToken(res.data.access_token)
              return res.data.access_token
            })
            .finally(() => {
              refreshPromise = null // clear lock when done
            })
        }

        const newToken = await refreshPromise
        originalRequest.headers["Authorization"] = `Bearer ${newToken}`
        return axiosInstance(originalRequest)
      } catch (err) {
        useAuthStore.getState().setAccessToken(null)
        return Promise.reject(err)
      }
    }

    return Promise.reject(error)
  },
)

export default axiosInstance
