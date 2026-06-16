import {
  createFileRoute,
  Outlet,
  redirect,
  useMatches,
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
    const matches = useMatches()
    const currentMatch = matches[matches.length - 1]
    const title =
      (currentMatch?.staticData as { title?: string })?.title || "Dashboard"

    return (
      <NotificationProvider>
        <SidebarProvider>
          <div className="flex min-h-screen w-full">
            {/* Sidebar */}
            <Sidebar />

            {/* Content area */}
            <div className="flex min-w-0 flex-1 flex-col">
              {/* Header */}
              <header className="h-topbar bg-sidebar sticky top-0 z-40 flex items-center justify-between border-b px-3 backdrop-blur-md md:px-4">
                <div className="flex items-center gap-2 md:gap-4">
                  <SidebarTrigger className="text-muted-foreground hover:bg-primary/10 hover:text-primary" />
                  <h1 className="truncate text-base font-semibold tracking-tight md:text-lg">
                    {title}
                  </h1>
                </div>

                <div className="flex items-center gap-1 md:gap-2">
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
