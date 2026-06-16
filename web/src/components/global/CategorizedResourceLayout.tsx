import { useState } from "react"
import { cn } from "@/lib/utils"
import { Category2 } from "iconsax-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

type Props = {
  sidebar: React.ReactNode
  topbar: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
  className?: string
}

export function CategorizedResourceLayout({
  sidebar,
  topbar,
  children,
  footer,
  className,
}: Props) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div
      className={cn(
        "min-h-content-area border-border bg-card flex w-full flex-col rounded-xl border shadow-sm md:flex-row",
        className,
      )}
    >
      {/* ── Sidebar (desktop) ─────────────────────────────────── */}
      <aside className="border-border bg-muted/30 hidden w-64 shrink-0 flex-col border-r md:flex">
        <div className="min-h-0 flex-1 overflow-y-auto">{sidebar}</div>
      </aside>

      {/* ── Sidebar (mobile sheet) ────────────────────────────── */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 p-0 md:hidden">
          <SheetHeader className="sr-only">
            <SheetTitle>Categories</SheetTitle>
          </SheetHeader>
          <div className="flex h-full flex-col overflow-y-auto">{sidebar}</div>
        </SheetContent>
      </Sheet>

      {/* ── Main column ───────────────────────────────────────── */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar — flexibly composed by consumer */}
        <div className="border-border flex shrink-0 items-center gap-2 overflow-x-auto border-b px-3 py-2 md:h-14 md:px-5 md:py-0">
          <Button
            variant="ghost"
            size="icon-sm"
            className="shrink-0 md:hidden"
            onClick={() => setMobileOpen(true)}
          >
            <Category2 size="18" color="currentColor" />
          </Button>
          {topbar}
        </div>

        {/* Content — fills remaining space */}
        <div className="flex h-full flex-1 flex-col p-4">{children}</div>

        {/* Optional Footer (e.g. fixed pagination) */}
        {footer && (
          <div className="border-border bg-card shrink-0 border-t">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
