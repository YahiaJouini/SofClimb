import {
  createFileRoute,
  Outlet,
  redirect,
  useLocation,
} from "@tanstack/react-router"
import { useAuthStore } from "@/store/auth"
import { Sidebar } from "@/components/global/Sidebar"
import { UserMenu } from "@/components/global/UserMenu"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"

export const Route = createFileRoute("/_protected")({
  beforeLoad: () => {
    const { accessToken, user } = useAuthStore.getState()
    if (!accessToken) throw redirect({ to: "/sign-in" })
    if (user && !user.is_onboarded) throw redirect({ to: "/onboarding" })
  },

  component: () => {
    const location = useLocation()
    const pathSegments = location.pathname.split("/").filter(Boolean)
    const lastSegment = pathSegments[pathSegments.length - 1] || "dashboard"
    const formattedTitle = lastSegment.replace(/-/g, " ")

    return (
      <SidebarProvider>
        <div className="flex min-h-screen w-full">
          {/* Sidebar */}
          <Sidebar />

          {/* Content area */}
          <div className="flex flex-1 flex-col">
            {/* Header */}
            <header className="sticky top-0 z-40 flex h-topbar items-center justify-between border-b bg-background/80 px-4 backdrop-blur-md">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="text-muted-foreground hover:bg-primary/10 hover:text-primary" />
                <h1 className="text-lg font-semibold capitalize tracking-tight">
                  {formattedTitle}
                </h1>
              </div>

              <UserMenu />
            </header>

            {/* Page content */}
            <main className="flex-1 p-main-pad">
              <Outlet />
            </main>
          </div>
        </div>
      </SidebarProvider>
    )
  },
})