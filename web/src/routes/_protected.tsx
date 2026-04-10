import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { useAuthStore } from "@/store/auth"
import { Sidebar } from "@/components/global/Sidebar"
import { UserMenu } from "@/components/global/UserMenu"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"

export const Route = createFileRoute("/_protected")({
  beforeLoad: () => {
    const { accessToken } = useAuthStore.getState()
    if (!accessToken) {
      throw redirect({ to: "/sign-in" })
    }
  },

  component: () => {
    return (
      <SidebarProvider>
        <Sidebar />
        <main className="bg-background flex min-h-screen w-full flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center justify-between border-b px-4">
            <SidebarTrigger className="text-muted-foreground hover:text-primary hover:bg-primary/10" />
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
