// routes/__root.tsx
import { Logo } from "@/components/global/Logo"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { initAuth } from "@/lib/initAuth"
import QueryProvider from "@/lib/queryClient"
import { useAuthStore } from "@/store/auth"
import { createRootRoute, Outlet } from "@tanstack/react-router"

export const Route = createRootRoute({
  beforeLoad: async () => {
    if (!useAuthStore.getState().isInitialized) {
      await initAuth()
    }
  },
  // to trigger the pending state while beforeLoad is resolving.
  loader: () => {},
  pendingComponent: () => (
    <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <Logo className="scale-125" />
    </div>
  ),
  component: () => (
    <QueryProvider>
      <TooltipProvider>
        <Outlet />
      </TooltipProvider>
      <Toaster
        position="top-center"
        richColors
        expand
        closeButton
        visibleToasts={5}
        duration={4000}
        gap={8}
        toastOptions={{
          classNames: {
            toast:
              "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
            description: "group-[.toast]:text-muted-foreground text-sm",
            actionButton:
              "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
            cancelButton:
              "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
            error: "group-[.toaster]:!text-destructive",
          },
        }}
      />
    </QueryProvider>
  ),
})
