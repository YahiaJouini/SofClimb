import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { useAuthStore } from "@/store/auth"

export const Route = createFileRoute("/_protected/_hr")({
  beforeLoad: () => {
    const { user } = useAuthStore.getState()
    if (user?.system_role !== "hr") {
      throw redirect({ to: "/unauthorized" })
    }
  },
  component: () => <Outlet />,
})
