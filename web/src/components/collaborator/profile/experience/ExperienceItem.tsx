import { formatDate } from "@/lib/helpers"
import type { Experience } from "@/types/collaborator"
import ProfileItemCard from "../ProfileItemCard"

type Props = {
  experience: Experience
  onEdit: (experience: Experience) => void
  onDelete: (experience: Experience) => void
}

export default function ExperienceItem({
  experience,
  onEdit,
  onDelete,
}: Props) {
  const endLabel = experience.is_current
    ? "Present"
    : experience.end_date
      ? formatDate(experience.end_date)
      : "Present"

  return (
    <ProfileItemCard
      onEdit={() => onEdit(experience)}
      onDelete={() => onDelete(experience)}
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-base leading-tight font-semibold tracking-wide text-zinc-900 uppercase">
          {experience.role}
        </h2>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <span className="text-sm font-medium text-zinc-800">
          {experience.company}
        </span>
        {experience.company_address && (
          <span className="text-sm text-zinc-400">
            {experience.company_address}
          </span>
        )}
        <span className="ml-auto font-mono text-xs tracking-tight text-zinc-400">
          {formatDate(experience.start_date)} — {endLabel}
        </span>
      </div>

      {experience.company_website && (
        <a
          href={experience.company_website}
          target="_blank"
          rel="noopener noreferrer"
          className="w-fit text-xs text-zinc-400 underline underline-offset-2 hover:text-zinc-700"
        >
          {experience.company_website}
        </a>
      )}

      {experience.description && (
        <p className="text-sm leading-relaxed text-zinc-500">
          {experience.description}
        </p>
      )}
    </ProfileItemCard>
  )
}
