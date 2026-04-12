import React from "react"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2 } from "lucide-react"
import ProfileSectionCard from "./ProfileSectionCard"

type Props = {
  onEdit: () => void
  onDelete: () => void
  children: React.ReactNode
}

export default function ProfileItemCard({ onEdit, onDelete, children }: Props) {
  return (
    <ProfileSectionCard className="group relative flex flex-col gap-3 border-zinc-200 bg-white transition-all hover:border-zinc-300 hover:shadow-md">
      <div className="absolute top-5 right-5 flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
        <Button
          onClick={onEdit}
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-zinc-600 shadow-none hover:bg-zinc-50"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Edit</span>
        </Button>
        <Button
          onClick={onDelete}
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-red-600 shadow-none hover:border-red-200 hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Delete</span>
        </Button>
      </div>

      {/* The rest of the content passed via children */}
      {children}
    </ProfileSectionCard>
  )
}
