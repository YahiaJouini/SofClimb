import {
  useCreateTraining,
  useTrainings,
  useUpdateTraining,
  useDeleteTraining,
} from "@/hooks/query/collaborator/useTraining"
import TrainingItem from "./TrainingItem"
import type { Training } from "@/types/collaborator"
import { useState, useMemo } from "react"
import { TrainingDialog } from "./TrainingDialog"
import SectionHeader from "../SectionHeader"
import ProfileSectionCard from "../ProfileSectionCard"
import StatBadge from "../StatBadge"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { toast } from "sonner"
import { ProfileSectionSkeleton } from "@/components/skeleton/ProfileSkeleton"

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
    return <div className="p-6 text-sm text-red-500">Something went wrong</div>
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
        onOpenChange={(val) => {
          if (!val) setDeletingId(null)
        }}
        onConfirm={async () => {
          if (!deletingId) return
          try {
            await deleteTraining(deletingId)
            toast.success("Training deleted")
          } catch (e: any) {
            toast.error(e?.response?.data?.message || "Something went wrong.")
          }
        }}
      />

      {/* LIST */}
      {items.length === 0 ? (
        <div className="py-4 text-center text-sm text-zinc-500">
          No trainings yet.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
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
