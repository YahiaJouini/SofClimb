import { cn } from "@/lib/utils"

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
        {/* Topbar — flexibly composed by consumer */}
        <div className="flex h-14 shrink-0 items-center border-b border-border px-5">
          {topbar}
        </div>

        {/* Content — fills remaining space */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {children}
        </div>

        {/* Optional Footer (e.g. fixed pagination) */}
        {footer && (
          <div className="shrink-0 border-t border-border bg-card">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
