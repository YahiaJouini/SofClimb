import React from "react"

export default function StatBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600">
      {children}
    </span>
  )
}
