import AuthProvider from "@/context/auth"
import QueryProvider from "@/lib/queryClient"
import { createRootRoute, Outlet } from "@tanstack/react-router"

const RootLayout = () => (
  <QueryProvider>
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  </QueryProvider>
)

export const Route = createRootRoute({ component: RootLayout })
