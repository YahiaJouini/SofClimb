import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import AuthImagePattern from "../components/auth/AuthImagePattern"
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
      <div className="flex-center bg-muted h-full w-full overflow-y-auto">
        <div className="my-5 w-[90%] md:max-w-3/4 xl:max-w-md">
          <Outlet />
        </div>
      </div>
<AuthImagePattern
  title="Shape Your Internal Career Path"
  subtitle="Discover projects, grow your skills, and unlock new opportunities within Sofrecom."
/>
    </div>
  )
}