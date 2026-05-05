import { authClient } from "@/lib/axios"
import type { AuthState } from "@/types/auth"
import { create } from "zustand"

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  isInitialized: false,
  setAuth: ({ accessToken, user }) =>
    set({ accessToken, user, isInitialized: true }),
  clearAuth: () => {
    if (useAuthStore.getState().accessToken !== null) {
      set({ accessToken: null, user: null })
    }
  },
  setInitialized: () => set({ isInitialized: true }),
  logout: async () => {
    try {
      await authClient.post("/auth/logout")
    } finally {
      set({ accessToken: null, user: null })
    }
  },
}))
