import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/helpers"
import type { Education } from "@/types/collaborator"
import { Pencil, Trash2 } from "lucide-react"

type Props = {
  education: Education
  onEdit: (education: Education) => void
  onDelete: (education: Education) => void
}

export default function EducationItem({ education, onEdit, onDelete }: Props) {
  const endLabel = education.is_current
    ? "Present"
    : education.end_date
      ? formatDate(education.end_date)
      : "Present"

  return (
    <div className="group flex flex-col gap-3 py-5">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-base leading-tight font-semibold tracking-wide text-zinc-900 uppercase">
          {education.degree}
        </h2>
        <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button
            onClick={() => onEdit(education)}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            variant="ghost"
            size="icon"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            onClick={() => onDelete(education)}
            className="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
            variant="ghost"
            size="icon"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <span className="text-sm font-medium text-zinc-800">
          {education.institution}
        </span>
        <span className="ml-auto font-mono text-xs tracking-tight text-zinc-400">
          {formatDate(education.start_date)} — {endLabel}
        </span>
      </div>

      {education.description && (
        <p className="text-sm leading-relaxed text-zinc-500">
          {education.description}
        </p>
      )}
    </div>
  )
}
