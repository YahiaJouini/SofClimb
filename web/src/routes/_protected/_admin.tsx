import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { useAuthStore } from "@/store/auth"

export const Route = createFileRoute("/_protected/_admin")({
  beforeLoad: () => {
    const { user } = useAuthStore.getState()
    if (user?.system_role !== "ADMIN") {
      throw redirect({ to: "/unauthorized" })
    }
  },
  component: () => <Outlet />,
})
