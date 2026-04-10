import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { useAuthStore } from "@/store/auth"

export const Route = createFileRoute("/_protected/_collaborator")({
  beforeLoad: () => {
    const { user } = useAuthStore.getState()
    console.log("user from collaborator : ", user)
    if (user?.system_role !== "COLLABORATOR") {
      throw redirect({ to: "/unauthorized" })
    }
  },
  component: () => <Outlet />,
})
