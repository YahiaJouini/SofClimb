import { formatDate } from "@/lib/helpers"
import type { Training } from "@/types/collaborator"
import ProfileItemCard from "../ProfileItemCard"
import { Teacher, Location, Calendar } from "iconsax-react"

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
      <div className="flex items-start gap-4">
        <div className="bg-secondary/80 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
          <Teacher size="20" variant="Bold" color="currentColor" />
        </div>

        <div className="flex flex-1 flex-col gap-2.5">
          <div className="flex flex-col">
            <h2 className="text-foreground text-base font-bold tracking-tight">
              {training.title}
            </h2>

            <div className="text-muted-foreground mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium">
              {training.location && (
                <div className="flex items-center gap-1.5">
                  <Location size="14" variant="Outline" color="currentColor" />
                  <span className="text-foreground/90">{training.location}</span>
                </div>
              )}

              <div className="flex items-center gap-1.5">
                <Calendar size="14" variant="Outline" color="currentColor" />
                <span className="font-mono tracking-tight">
                  {formatDate(training.start_date)}
                  {training.end_date && ` — ${formatDate(training.end_date)}`}
                </span>
              </div>
            </div>
          </div>

          {training.description && (
            <p className="text-foreground/80 mt-1 text-sm leading-relaxed">
              {training.description}
            </p>
          )}
        </div>
      </div>
    </ProfileItemCard>
  )
}
