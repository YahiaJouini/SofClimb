// routes/__root.tsx
import { initAuth } from "@/lib/initAuth"
import QueryProvider from "@/lib/queryClient"
import { useAuthStore } from "@/store/auth"
import { createRootRoute, Outlet } from "@tanstack/react-router"

export const Route = createRootRoute({
  beforeLoad: async () => {
    if (!useAuthStore.getState().isInitialized) {
      await initAuth()
    }
  },
  component: () => (
    <QueryProvider>
      <Outlet />
    </QueryProvider>
  ),
})
