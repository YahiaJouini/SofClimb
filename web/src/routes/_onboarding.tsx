import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { useAuthStore } from "@/store/auth"
import { Logo } from "@/components/global/Logo"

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
      <header className="flex items-center justify-center px-6 py-4">
        <Logo className="scale-110" />
      </header>

      {/* Content */}
      <main className="flex flex-1 items-start justify-center px-4 pb-8">
        <div className="w-full max-w-3xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
