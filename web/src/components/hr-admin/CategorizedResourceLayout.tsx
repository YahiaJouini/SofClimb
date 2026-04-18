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
    <div className={cn("h-content-area flex w-full", className)}>
      {/* Sidebar — flat surface, no card wrapping */}
      <aside className="w-72 shrink-0 border-r border-border bg-card flex flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto">
          {sidebar}
        </div>
      </aside>

      {/* Main — column of [topbar | content] */}
      <div className="flex flex-1 flex-col overflow-hidden bg-background">
        {/* Topbar */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-6">
          <span className="text-sm font-semibold text-foreground">{headerTitle}</span>
          {headerAction}
        </div>

        {/* Content frame */}
        <div className="flex flex-1 flex-col overflow-hidden p-6">
          <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-border bg-card">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
