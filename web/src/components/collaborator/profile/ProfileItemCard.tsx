import React from "react"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2 } from "lucide-react"

type Props = {
  onEdit: () => void
  onDelete: () => void
  children: React.ReactNode
}

export default function ProfileItemCard({ onEdit, onDelete, children }: Props) {
  return (
    <div className="group relative flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition-all hover:border-zinc-300 hover:shadow-md">
      <div className="absolute right-5 top-5 opacity-0 transition-opacity group-hover:opacity-100 flex items-center gap-2">
        <Button
          onClick={onEdit}
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 shadow-none text-zinc-600 hover:bg-zinc-50"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Edit</span>
        </Button>
        <Button
          onClick={onDelete}
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 shadow-none text-red-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Delete</span>
        </Button>
      </div>

      {/* The rest of the content passed via children */}
      {children}
    </div>
  )
}
