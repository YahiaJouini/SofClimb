import {
  useCreateTraining,
  useTrainings,
  useUpdateTraining,
} from "@/hooks/query/collaborator/useTraining"
import TrainingItem from "./TrainingItem"
import type { Training } from "@/types/collaborator"
import { useState, useMemo } from "react"
import { TrainingDialog } from "./TrainingDialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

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
      <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-5">
        <div>
          <h2 className="text-lg font-semibold text-zinc-800">
            Trainings
          </h2>

          <div className="mt-2 flex gap-2">
            <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600">
              {stats.count} trainings
            </span>
          </div>
        </div>

        <Button
          variant="outline"
          className="flex items-center gap-2"
          onClick={() => setCreateOpen(true)}
        >
          <Plus size={16} />
          Add
        </Button>
      </div>

      {/* DIALOGS */}
      <TrainingDialog
        mode="create"
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={(data) => createTraining(data)}
      />

      {selected && (
        <TrainingDialog
          mode="update"
          open={!!selected}
          onOpenChange={(val) => {
            if (!val) setSelected(null)
          }}
          defaultValues={selected}
          onSubmit={(data) => updateTraining({ id: selected.id, data })}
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
