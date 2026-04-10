import React from "react"

export default function StatBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-600 shadow-sm">
      {children}
    </span>
  )
}
