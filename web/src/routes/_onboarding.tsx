import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { useAuthStore } from "@/store/auth"
import { Logo } from "@/components/global/Logo"
import { ThemeToggle } from "@/components/global/ThemeToggle"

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
            : "/hr/overview",
      })
    }
  },
})

function OnboardingLayout() {
  return (
    <div className="bg-background relative flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-border/40 flex items-center justify-between border-b px-6 py-4">
        <Logo className="scale-110" />
        <ThemeToggle />
      </header>

      {/* Content — vertically centered */}
      <main className="flex min-h-[80vh] flex-1 items-center justify-center px-4 pb-8">
        <div className="w-full max-w-3xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
