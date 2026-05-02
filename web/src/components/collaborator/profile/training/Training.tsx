import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { ProfileSectionSkeleton } from "@/components/skeleton/ProfileSkeleton"
import {
  useCreateTraining,
  useDeleteTraining,
  useTrainings,
  useUpdateTraining,
} from "@/hooks/query/collaborator/useTraining"
import type { Training } from "@/types/collaborator"
import { useMemo, useState } from "react"
import ProfileSectionCard from "../ProfileSectionCard"
import SectionHeader from "../SectionHeader"
import StatBadge from "../StatBadge"
import { TrainingDialog } from "./TrainingDialog"
import TrainingItem from "./TrainingItem"
import { Teacher } from "iconsax-react"

export default function Training() {
  const { data: items, isLoading, isError } = useTrainings()
  const [createOpen, setCreateOpen] = useState(false)
  const [selected, setSelected] = useState<Training | null>(null)
  const [deletingId, setDeletingId] = useState<Training["id"] | null>(null)
  const { mutateAsync: createTraining } = useCreateTraining()
  const { mutateAsync: updateTraining } = useUpdateTraining()
  const { mutateAsync: deleteTraining } = useDeleteTraining()

  const stats = useMemo(() => {
    if (!items || items.length === 0) {
      return { count: 0 }
    }

    return {
      count: items.length,
    }
  }, [items])

  if (isLoading) {
    return <ProfileSectionSkeleton />
  }

  if (isError || !items) {
    return (
      <ProfileSectionCard>
        <div className="text-destructive p-6 text-sm font-medium">
          Failed to load trainings.
        </div>
      </ProfileSectionCard>
    )
  }

  return (
    <ProfileSectionCard>
      {/* HEADER */}
      <SectionHeader title="Trainings" onAdd={() => setCreateOpen(true)}>
        <StatBadge>{stats.count} trainings</StatBadge>
      </SectionHeader>

      {/* DIALOGS */}
      <TrainingDialog
        mode="create"
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={(data) => createTraining(data)}
      />

      {selected && (
        <TrainingDialog
          mode="update"
          open={!!selected}
          onOpenChange={(val) => {
            if (!val) setSelected(null)
          }}
          defaultValues={selected}
          onUpdate={(data) => updateTraining({ id: selected.id, data })}
        />
      )}

      <ConfirmDialog
        open={!!deletingId}
        onOpenChange={(val) => !val && setDeletingId(null)}
        resourceName="Training"
        successMessage="Training deleted"
        onConfirm={() => deleteTraining(deletingId!)}
      />

      {/* LIST */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <div className="bg-secondary text-muted-foreground flex size-12 items-center justify-center rounded-full">
            <Teacher size="24" variant="Outline" color="currentColor" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">
            No trainings documented yet.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-6 pt-2">
          {items.map((exp) => (
            <TrainingItem
              key={exp.id}
              training={exp}
              onEdit={setSelected}
              onDelete={(exp) => setDeletingId(exp.id)}
            />
          ))}
        </div>
      )}
    </ProfileSectionCard>
  )
}
