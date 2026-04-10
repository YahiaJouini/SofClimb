import React from "react"

export default function ProfileSectionCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white">
      {children}
    </div>
  )
}
