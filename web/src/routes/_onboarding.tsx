import {
  createFileRoute,
  Outlet,
  redirect,
  useNavigate,
} from "@tanstack/react-router"
import { useAuthStore } from "@/store/auth"
import { Logo } from "@/components/global/Logo"
import { ThemeToggle } from "@/components/global/ThemeToggle"
import { Logout } from "iconsax-react"
import { Button } from "@/components/ui/button"
import { OnboardingSidebar } from "@/components/onboarding/OnboardingSidebar"

export const Route = createFileRoute("/_onboarding")({
  component: OnboardingLayout,
  beforeLoad: () => {
    const { accessToken, user } = useAuthStore.getState()

    if (!accessToken) {
      throw redirect({ to: "/sign-in" })
    }

    if (user?.is_onboarded) {
      throw redirect({
        to:
          user.system_role === "COLLABORATOR"
            ? "/collaborator/overview"
            : "/talent-manager/overview",
      })
    }
  },
})

function OnboardingLayout() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const handleSignOut = async () => {
    await logout()
    navigate({ to: "/sign-in" })
  }

  return (
    <div className="bg-background flex h-screen w-full flex-col overflow-hidden">
      {/* Top bar — full-width, flush, white surface */}
      <header className="bg-sidebar border-border/50 z-10 flex h-[64px] shrink-0 items-center justify-between border-b px-4 md:px-8">
        <Logo />
        <div className="flex items-center gap-2">
          {user?.email && (
            <span className="text-muted-foreground hidden text-xs sm:inline">
              Login as {user.email}
            </span>
          )}
          <div className="bg-border/60 mx-1 hidden h-4 w-px sm:block" />
          <ThemeToggle />
          <Button
            variant="ghost"
            onClick={handleSignOut}
            className="gap-1.5 text-xs"
          >
            <Logout size={14} color="currentColor" />
            <span>Log out</span>
          </Button>
        </div>
      </header>

      {/* Two-panel body — padded on all sides */}
      <div className="flex flex-1 flex-col gap-5 overflow-hidden p-4 md:flex-row md:p-8">
        {/* Sidebar — rounded floating panel with distinct tint */}
        <aside className="bg-sidebar border-sidebar-border hidden w-[25%] min-w-[350px] shrink-0 flex-col overflow-y-auto rounded-2xl border md:flex">
          <OnboardingSidebar />
        </aside>

        {/* Content — full width, scroll via absolute inset fill */}
        <main className="relative flex-1">
          <div className="absolute inset-0 overflow-y-auto px-4 py-4 md:px-10 md:py-8">
            <div className="flex min-h-full flex-col">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
