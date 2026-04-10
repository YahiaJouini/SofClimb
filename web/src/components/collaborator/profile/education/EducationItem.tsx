import { formatDate } from "@/lib/helpers"
import type { Education } from "@/types/collaborator"
import ProfileItemCard from "../ProfileItemCard"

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
    <ProfileItemCard
      onEdit={() => onEdit(education)}
      onDelete={() => onDelete(education)}
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-base leading-tight font-semibold tracking-wide text-zinc-900 uppercase">
          {education.degree}
        </h2>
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
    </ProfileItemCard>
  )
}
