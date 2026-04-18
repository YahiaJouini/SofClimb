type Props = {
  sidebar: React.ReactNode
  headerTitle: string
  headerAction?: React.ReactNode
  children: React.ReactNode
}

export function CategorizedResourceLayout({
  sidebar,
  headerTitle,
  headerAction,
  children,
}: Props) {
  return (
    <div className="h-content-area flex w-full overflow-hidden">
      <aside className="bg-card border-border w-72 shrink-0 border-r">
        <div className="h-full overflow-y-auto p-4">{sidebar}</div>
      </aside>

      <main className="flex flex-1 flex-col overflow-hidden p-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold">{headerTitle}</h1>
          {headerAction}
        </div>

        <div className="bg-card border-border flex-1 overflow-hidden rounded-xl border shadow-sm">
          {children}
        </div>
      </main>
    </div>
  )
}
