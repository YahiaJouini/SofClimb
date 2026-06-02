import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import AuthImagePattern from "../components/auth/AuthImagePattern"
import { Logo } from "@/components/global/Logo"
import { useAuthStore } from "@/store/auth"
import { getRoleLandingPath } from "@/lib/auth-redirect"

export const Route = createFileRoute("/_auth")({
  component: Layout,
  beforeLoad: () => {
    const { accessToken, user } = useAuthStore.getState()
    if (accessToken && user) {
      if (!user.is_onboarded) {
        throw redirect({ to: "/onboarding" })
      }
      throw redirect({ to: getRoleLandingPath(user.system_role) })
    }
  },
})

function Layout() {
  return (
    <div className="grid h-screen md:grid-cols-2">
      <div className="relative flex h-full w-full flex-col bg-background overflow-y-auto">
        <div className="absolute left-6 top-6">
          <Logo />
        </div>
        <div className="flex-center flex-1">
          <div className="my-5 w-[90%] md:max-w-3/4 xl:max-w-md">
            <Outlet />
          </div>
        </div>
      </div>
<AuthImagePattern
  title="Your Skills. Your Next Move."
  subtitle="Sofclimb maps your expertise to real project needs across the organization — bridging the gap between where you are and where you want to be."
/>
    </div>
  )
}