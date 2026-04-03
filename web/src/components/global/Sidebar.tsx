import { cn } from "@/lib/utils"
import { Link } from "@tanstack/react-router"
import { ChevronLeft, ChevronRight, LogOut } from "lucide-react"
import { useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DASHBOARD_LINKS } from "@/lib/navigation"
import { useAuthStore } from "@/store/auth"

export function Sidebar() {
  const { user, logout } = useAuthStore()
  const [isOpen, setIsOpen] = useState(true)

  const asideClasses = cn(
    "text-muted-foreground border-border bg-card fixed top-0 left-0 flex h-screen flex-col border-r transition-all duration-300 ease-in-out z-50 overflow-hidden",
    isOpen ? "w-64" : "w-20",
  )

  if (!user) return null
  const items = DASHBOARD_LINKS["employee"] || []

  return (
    <>
      <aside className={asideClasses}>
        <div className="text-theme border-border flex min-h-18.25 items-center justify-between border-b px-4 py-4">
          <Link
            to="/"
            className={cn(
              "text-main overflow-hidden text-lg font-bold whitespace-nowrap transition-all duration-300",
              isOpen ? "mr-2 w-auto opacity-100" : "w-0 opacity-0",
            )}
          >
            CareFlow
          </Link>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={cn(
              "text-foreground hover:bg-accent hover:text-accent-foreground rounded-lg p-1.5 transition-all duration-300",
              !isOpen && "mx-auto",
            )}
          >
            {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-2 px-3 py-6">
          {items.map((item) => {
            const Icon = item.icon
            return (
              <Link
                to={item.href as any}
                key={item.href}
                className={cn(
                  "text-foreground hover:bg-accent hover:text-accent-foreground flex items-center rounded-lg px-4 py-3 text-sm font-semibold transition-all",
                  !isOpen && "justify-center px-0",
                )}
                activeProps={{
                  className:
                    "bg-primary pointer-events-none text-primary-foreground",
                }}
                activeOptions={{ exact: true }}
                title={!isOpen ? item.label : undefined}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span
                  className={cn(
                    "overflow-hidden whitespace-nowrap transition-all duration-300",
                    isOpen ? "ml-3 w-auto opacity-100" : "w-0 opacity-0",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            )
          })}
        </nav>

        <div className="border-border border-t p-4">
          <div
            className={cn(
              "flex items-center transition-all duration-300",
              isOpen ? "gap-3 px-2" : "justify-center",
            )}
          >
            <Avatar className="h-10 w-10 shrink-0">
              <AvatarImage src={user?.image_url} alt={user?.first_name} />
              <AvatarFallback>
                {user.first_name[0]}
                {user.last_name[0]}
              </AvatarFallback>
            </Avatar>
            <div
              className={cn(
                "flex flex-col overflow-hidden whitespace-nowrap transition-all duration-300",
                isOpen ? "w-auto opacity-100" : "w-0 opacity-0",
              )}
            >
              <span className="text-foreground text-sm font-medium">
                {user?.first_name} {user.last_name}
              </span>
              <span className="text-muted-foreground text-xs capitalize">
                {user?.system_role}
              </span>
            </div>
          </div>

          <button
            onClick={logout}
            className={cn(
              "bg-destructive text-destructive-foreground hover:bg-destructive/90 mt-4 flex items-center overflow-hidden rounded-lg transition-all duration-300",
              isOpen
                ? "w-full gap-2 px-3 py-2"
                : "mx-auto h-10 w-10 justify-center",
            )}
            title={!isOpen ? "Logout" : undefined}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span
              className={cn(
                "overflow-hidden text-sm font-bold whitespace-nowrap transition-all duration-300",
                isOpen ? "w-auto opacity-100" : "w-0 opacity-0",
              )}
            >
              Logout
            </span>
          </button>
        </div>
      </aside>

      <div
        className="transition-all duration-300 ease-in-out"
        style={{ width: isOpen ? "16rem" : "5rem" }}
      />
    </>
  )
}
