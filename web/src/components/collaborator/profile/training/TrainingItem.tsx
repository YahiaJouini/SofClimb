import { formatDate } from "@/lib/helpers"
import type { Training } from "@/types/collaborator"
import ProfileItemCard from "../ProfileItemCard"

type Props = {
  training: Training
  onEdit: (training: Training) => void
  onDelete: (training: Training) => void
}

export default function TrainingItem({ training, onEdit, onDelete }: Props) {
  return (
    <ProfileItemCard
      onEdit={() => onEdit(training)}
      onDelete={() => onDelete(training)}
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-base leading-tight font-semibold tracking-wide text-zinc-900 uppercase">
          {training.title}
        </h2>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        {training.location && (
          <span className="text-sm font-medium text-zinc-800">
            {training.location}
          </span>
        )}
        <span className="ml-auto font-mono text-xs tracking-tight text-zinc-400">
          {formatDate(training.start_date)}
          {training.end_date && ` — ${formatDate(training.end_date)}`}
        </span>
      </div>

      {training.description && (
        <p className="text-sm leading-relaxed text-zinc-500">
          {training.description}
        </p>
      )}
    </ProfileItemCard>
  )
}
