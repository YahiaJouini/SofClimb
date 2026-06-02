import { useState } from "react"
import { LogOut, User as UserIcon } from "lucide-react"
import { useAuthStore } from "@/store/auth"
import { UserAvatar } from "@/components/global/UserAvatar"
import { Button } from "@/components/ui/button"
import { useNavigate, useRouter } from "@tanstack/react-router"
import { toast } from "react-hot-toast"
import axios from "axios"
import { AnimatedDropdown } from "@/components/global/AnimatedDropdown"

export function UserMenu() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const router = useRouter()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  if (!user) return null

  const formattedRole = user.system_role.toLowerCase().replaceAll("_", " ")

  const handleLogout = async () => {
    const toastId = toast.loading("Logging out…")
    setIsLoggingOut(true)
    try {
      await logout()
      toast.success("Logged out successfully.", { id: toastId })
      await router.invalidate()
      navigate({ to: "/sign-in" })
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.detail ?? "An error occurred.")
        : "An unexpected error occurred."
      toast.error(message, { id: toastId, duration: 6000 })
    } finally {
      setIsLoggingOut(false)
    }
  }

  const handleProfile = () => {
    if (user.system_role === "COLLABORATOR") {
      navigate({ to: "/collaborator/profile" })
    }
  }

  return (
    <AnimatedDropdown
      className="w-60"
      trigger={
        <Button variant="ghost" className="relative h-8 w-8 rounded-full pointer-events-none">
          <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full border border-border">
            <UserAvatar
              imageUrl={user.image_url}
              firstName={user.first_name}
              lastName={user.last_name}
            />
          </div>
        </Button>
      }
    >
      {(close) => (
        <div className="flex flex-col">
          <div className="flex flex-col bg-muted/30 p-4 border-b border-border/50">
            <p className="text-sm font-semibold leading-tight text-foreground truncate">
              {user.first_name} {user.last_name}
            </p>
            <p className="text-xs leading-none text-muted-foreground mt-1.5 truncate">
              {user.email}
            </p>
            <p className="text-xs leading-none capitalize text-muted-foreground/70 mt-1 truncate">
              {formattedRole}
            </p>
          </div>
          
          <div className="p-1.5 flex flex-col gap-0.5">
            {user.system_role === "COLLABORATOR" && (
              <button
                onClick={() => {
                  close()
                  handleProfile()
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
              >
                <UserIcon className="h-4 w-4 text-muted-foreground" />
                <span>My Profile</span>
              </button>
            )}
            <button
              onClick={() => {
                handleLogout()
                close()
              }}
              disabled={isLoggingOut}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:pointer-events-none disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" />
              <span>{isLoggingOut ? "Logging out…" : "Log out"}</span>
            </button>
          </div>
        </div>
      )}
    </AnimatedDropdown>
  )
}
