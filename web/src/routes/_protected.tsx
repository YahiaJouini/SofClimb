import {
  createFileRoute,
  Outlet,
  redirect,
  useLocation,
} from "@tanstack/react-router"
import { useAuthStore } from "@/store/auth"
import { Sidebar } from "@/components/global/Sidebar"
import { UserMenu } from "@/components/global/UserMenu"
import { ThemeToggle } from "@/components/global/ThemeToggle"
import { NotificationsDropdown } from "@/components/global/NotificationsDropdown"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { NotificationProvider } from "@/contexts/NotificationContext"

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
      <NotificationProvider>
        <SidebarProvider>
          <div className="flex min-h-screen w-full">
            {/* Sidebar */}
            <Sidebar />

            {/* Content area */}
            <div className="flex min-w-0 flex-1 flex-col">
              {/* Header */}
              <header className="h-topbar bg-sidebar sticky top-0 z-40 flex items-center justify-between border-b px-4 backdrop-blur-md">
                <div className="flex items-center gap-4">
                  <SidebarTrigger className="text-muted-foreground hover:bg-primary/10 hover:text-primary" />
                  <h1 className="text-lg font-semibold tracking-tight capitalize">
                    {formattedTitle}
                  </h1>
                </div>

                <div className="flex items-center gap-2">
                  <ThemeToggle />
                  <NotificationsDropdown />
                  <UserMenu />
                </div>
              </header>

              {/* Page content */}
              <main className="p-main-pad bg-background flex-1 overflow-y-auto">
                <Outlet />
              </main>
            </div>
          </div>
        </SidebarProvider>
      </NotificationProvider>
    )
  },
})
