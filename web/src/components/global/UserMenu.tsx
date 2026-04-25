import { useState } from "react"
import { LogOut, User as UserIcon } from "lucide-react"
import { useAuthStore } from "@/store/auth"
import { UserAvatar } from "@/components/global/UserAvatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { useNavigate } from "@tanstack/react-router"
import { toast } from "react-hot-toast"
import axios from "axios"

export function UserMenu() {
  const { user, logout } = useAuthStore()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  if (!user) return null

  const formattedRole = user.system_role.toLowerCase().replaceAll("_", " ")

  const handleLogout = async () => {
    const toastId = toast.loading("Logging out…")
    setIsLoggingOut(true)
    try {
      await logout()
      toast.success("Logged out successfully.", { id: toastId })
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

  return (
    <DropdownMenu open={open} onOpenChange={(o) => !isLoggingOut && setOpen(o)}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full">
            <UserAvatar
              imageUrl={user.image_url}
              firstName={user.first_name}
              lastName={user.last_name}
            />
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm leading-none font-medium">
              {user.first_name} {user.last_name}
            </p>
            <p className="text-muted-foreground text-xs leading-none capitalize">
              {formattedRole}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup className="p-0!">
          <DropdownMenuItem className="cursor-pointer">
            <UserIcon className="mr-2 h-4 w-4" />
            <span>Profile</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer disabled:pointer-events-none disabled:opacity-50"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>{isLoggingOut ? "Logging out…" : "Log out"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
