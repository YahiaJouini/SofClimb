// routes/__root.tsx
import { useEffect } from "react"
import { Logo } from "@/components/global/Logo"
import { Toaster } from "react-hot-toast"
import { TooltipProvider } from "@/components/ui/tooltip"
import { initAuth } from "@/lib/initAuth"
import QueryProvider from "@/lib/queryClient"
import { useAuthStore } from "@/store/auth"
import { ThemeProvider } from "@/components/theme-provider"
import { createRootRoute, Outlet, useMatches } from "@tanstack/react-router"

function DocumentTitle() {
  const matches = useMatches()
  const currentMatch = matches[matches.length - 1]
  const title = (currentMatch?.staticData as { title?: string })?.title

  useEffect(() => {
    document.title = title ? `${title} — Sofclimb` : "Sofclimb"
  }, [title])

  return null
}

export const Route = createRootRoute({
  beforeLoad: async () => {
    if (!useAuthStore.getState().isInitialized) {
      await initAuth()
    }
  },
  loader: () => {},
  pendingComponent: () => (
    <div className="bg-background flex min-h-screen w-full items-center justify-center">
      <Logo className="scale-125" />
    </div>
  ),
  component: () => (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <QueryProvider>
        <TooltipProvider>
          <DocumentTitle />
          <div className="bg-background min-h-screen w-full">
            <Outlet />
          </div>
        </TooltipProvider>
        <Toaster
          position="top-center"
          gutter={12}
          toastOptions={{
            duration: 4000,
            className:
              "bg-card/90 backdrop-blur-xl border border-border/60 text-foreground shadow-2xl rounded-xl p-4 text-base font-medium antialiased max-w-md",
            success: {
              iconTheme: {
                primary: "#10b981",
                secondary: "#ffffff",
              },
            },
            error: {
              iconTheme: {
                primary: "#f43f5e",
                secondary: "#ffffff",
              },
            },
            loading: {
              iconTheme: {
                primary: "#f59e0b",
                secondary: "rgba(245, 158, 11, 0.2)",
              },
            },
          }}
        />
      </QueryProvider>
    </ThemeProvider>
  ),
})
