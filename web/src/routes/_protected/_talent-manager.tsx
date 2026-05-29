import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { useAuthStore } from "@/store/auth"

export const Route = createFileRoute("/_protected/_talent-manager")({
  beforeLoad: () => {
    const { user } = useAuthStore.getState()
    if (user?.system_role !== "TALENT_MANAGER") {
      throw redirect({ to: "/unauthorized" })
    }
  },
  component: () => <Outlet />,
})
