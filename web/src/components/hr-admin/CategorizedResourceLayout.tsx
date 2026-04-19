import { cn } from "@/lib/utils"

type Props = {
  sidebar: React.ReactNode
  headerTitle: string
  headerAction?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export function CategorizedResourceLayout({
  sidebar,
  headerTitle,
  headerAction,
  children,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "h-content-area flex w-full overflow-hidden rounded-xl border border-border bg-card shadow-sm",
        className,
      )}
    >
      {/* ── Sidebar ───────────────────────────────────────────── */}
      <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-muted/30">
        <div className="min-h-0 flex-1 overflow-y-auto">{sidebar}</div>
      </aside>

      {/* ── Main column ───────────────────────────────────────── */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-5">
          <span className="text-sm font-semibold text-foreground tracking-tight">
            {headerTitle}
          </span>
          {headerAction}
        </div>

        {/* Content — fills remaining space, no extra wrapper padding */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  )
}
