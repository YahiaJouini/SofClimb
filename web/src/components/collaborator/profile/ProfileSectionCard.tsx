import React from "react"

export default function ProfileSectionCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-card rounded-xl border shadow-sm">
      {children}
    </div>
  )
}
