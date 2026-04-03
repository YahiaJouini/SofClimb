import { useInitAuth } from "@/hooks/useInitAuth"
import QueryProvider from "@/lib/queryClient"
import { useAuthStore } from "@/store/auth"
import { createRootRoute, Outlet } from "@tanstack/react-router"

const RootLayout = () => (
  <QueryProvider>
    <AuthGate />
  </QueryProvider>
)

const AuthGate = () => {
  useInitAuth()
  const isInitialized = useAuthStore((s) => s.isInitialized)
  if (!isInitialized) return <div>Loading...</div>
  return <Outlet />
}

export const Route = createRootRoute({ component: RootLayout })
