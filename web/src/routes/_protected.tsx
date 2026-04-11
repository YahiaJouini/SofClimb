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
    if (!accessToken) {
      throw redirect({ to: "/sign-in" })
    }
    if (user && !user.is_onboarded) {
      throw redirect({ to: "/onboarding" })
    }
  },

  component: () => {
    const location = useLocation()
    const pathSegments = location.pathname.split("/").filter(Boolean)
    const lastSegment = pathSegments[pathSegments.length - 1] || "Dashboard"
    const formattedTitle = lastSegment.replace(/-/g, " ")

    return (
      <SidebarProvider>
        <Sidebar />
        <main className="bg-background flex min-h-screen w-full flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center justify-between border-b px-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="text-muted-foreground hover:text-primary hover:bg-primary/10" />
              <h1 className="text-lg font-semibold tracking-tight capitalize">
                {formattedTitle}
              </h1>
            </div>
            <UserMenu />
          </header>
          <div className="container mx-auto flex-1 overflow-auto p-8">
            <Outlet />
          </div>
        </main>
      </SidebarProvider>
    )
  },
})
