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
    const lastSegment = pathSegments[pathSegments.length - 1] || "Dashboard"
    const formattedTitle = lastSegment.replace(/-/g, " ")

    return (
      <SidebarProvider>
        <Sidebar />
        <main className="relative flex min-h-screen w-full flex-1 flex-col">
          <header
            className="h-topbar bg-background/80 fixed top-0 right-0 z-40 flex items-center justify-between border-b px-4 backdrop-blur-md transition-[width,left] duration-200 ease-linear"
            style={{
              left: "var(--sidebar-width)",
              width: "calc(100% - var(--sidebar-width))",
            }}
          >
            <div className="flex items-center gap-4">
              <SidebarTrigger className="text-muted-foreground hover:bg-primary/10 hover:text-primary" />
              <h1 className="text-lg font-semibold tracking-tight capitalize">
                {formattedTitle}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <UserMenu />
            </div>
          </header>

          {/* Content wrapper with synchronized padding */}
          <div className="mt-topbar p-main-pad">
            <Outlet />
          </div>
        </main>
      </SidebarProvider>
    )
  },
})
