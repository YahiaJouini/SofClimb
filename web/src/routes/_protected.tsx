import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { useAuthStore } from "@/store/auth"
import { Sidebar } from "@/components/global/Sidebar"

export const Route = createFileRoute("/_protected")({
  beforeLoad: () => {
    const { accessToken } = useAuthStore.getState()

    if (!accessToken) {
      throw redirect({ to: "/sign-in" })
    }
  },

  component: () => {
    return (
      <div className="relative flex min-h-screen w-full">
        <Sidebar />
        <main className="bg-background container mx-auto flex-1 overflow-auto p-12">
          <Outlet />
        </main>
      </div>
    )
  },
})