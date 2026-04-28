import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import AuthImagePattern from "../components/auth/AuthImagePattern"
import { useAuthStore } from "@/store/auth"

export const Route = createFileRoute("/_auth")({
  component: Layout,
  beforeLoad: () => {
    const { accessToken, user } = useAuthStore.getState()
    if (accessToken) {
      if (user?.system_role === "COLLABORATOR") return redirect({to:"/collaborator/overview"})
      if (user?.system_role === "HR") return redirect({to:"/hr/overview"})
      if (user?.system_role === "ADMIN") return redirect({to:"/hr/overview"})
    }
  },
})

function Layout() {
  return (
    <div className="grid h-screen md:grid-cols-2">
      <div className="flex-center bg-muted h-full w-full"> 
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