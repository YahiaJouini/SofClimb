import { Monitor, Moon, Sun, Check } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import { AnimatedDropdown } from "@/components/global/AnimatedDropdown"

export function ThemeToggle() {
  const { setTheme, theme } = useTheme()

  return (
    <AnimatedDropdown
      className="w-48"
      trigger={
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9 rounded-full pointer-events-none"
        >
          <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      }
    >
      {(close) => (
        <div className="flex flex-col p-1.5 gap-0.5">
          <button
            onClick={() => {
              setTheme("light")
              close()
            }}
            className="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-muted-foreground" />
              <span>Light</span>
            </div>
            {theme === "light" && <Check className="h-4 w-4" />}
          </button>
          <button
            onClick={() => {
              setTheme("dark")
              close()
            }}
            className="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            <div className="flex items-center gap-2">
              <Moon className="h-4 w-4 text-muted-foreground" />
              <span>Dark</span>
            </div>
            {theme === "dark" && <Check className="h-4 w-4" />}
          </button>
          <button
            onClick={() => {
              setTheme("system")
              close()
            }}
            className="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            <div className="flex items-center gap-2">
              <Monitor className="h-4 w-4 text-muted-foreground" />
              <span>System default</span>
            </div>
            {theme === "system" && <Check className="h-4 w-4" />}
          </button>
        </div>
      )}
    </AnimatedDropdown>
  )
}
