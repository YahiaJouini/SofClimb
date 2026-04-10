import {
  useCreateTraining,
  useTrainings,
  useUpdateTraining,
} from "@/hooks/query/collaborator/useTraining"
import TrainingItem from "./TrainingItem"
import type { Training } from "@/types/collaborator"
import { useState, useMemo } from "react"
import { TrainingDialog } from "./TrainingDialog"
import SectionHeader from "../SectionHeader"
import StatBadge from "@/components/collaborator/profile/StatBadge"

export default function Training() {
  const { data: items, isLoading, isError } = useTrainings()
  const [createOpen, setCreateOpen] = useState(false)
  const [selected, setSelected] = useState<Training | null>(null)
  const { mutateAsync: createTraining } = useCreateTraining()
  const { mutateAsync: updateTraining } = useUpdateTraining()

  const stats = useMemo(() => {
    if (!items || items.length === 0) {
      return { count: 0 }
    }

    return {
      count: items.length,
    }
  }, [items])

  if (isLoading) {
    return <div className="p-6 text-sm text-zinc-500">Loading...</div>
  }

  if (isError || !items) {
    return <div className="p-6 text-sm text-red-500">Something went wrong</div>
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white">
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

      {/* LIST */}
      {items.length === 0 ? (
        <div className="px-6 py-10 text-sm text-zinc-500">
          No trainings yet.
        </div>
      ) : (
        <div className="divide-y divide-zinc-200">
          {items.map((trn) => (
            <div key={trn.id} className="px-6 py-5">
              <TrainingItem training={trn} onEdit={setSelected} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
