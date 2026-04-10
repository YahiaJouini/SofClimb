import {
  useCreateEducation,
  useEducation,
  useUpdateEducation,
} from "@/hooks/query/collaborator/useEducation"
import EducationItem from "./EducationItem"
import type { Education } from "@/types/collaborator"
import { useState, useMemo } from "react"
import { EducationDialog } from "./EducationDialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default function Education() {
  const { data: items, isLoading, isError } = useEducation()
  const [createOpen, setCreateOpen] = useState(false)
  const [selected, setSelected] = useState<Education | null>(null)
  const { mutateAsync: createEducation } = useCreateEducation()
  const { mutateAsync: updateEducation } = useUpdateEducation()

  const stats = useMemo(() => {
    if (!items || items.length === 0) {
      return { count: 0, institutions: 0 }
    }

    const institutions = new Set(items.map((e) => e.institution)).size

    return {
      count: items.length,
      institutions,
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
            Education
          </h2>

          <div className="mt-2 flex gap-2">
            <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600">
              {stats.count} entries
            </span>
            <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600">
              {stats.institutions} institutions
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
      <EducationDialog
        mode="create"
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={(data) => createEducation(data)}
      />

      {selected && (
        <EducationDialog
          mode="update"
          open={!!selected}
          onOpenChange={(val) => {
            if (!val) setSelected(null)
          }}
          defaultValues={selected}
          onSubmit={(data) => updateEducation({ id: selected.id, data })}
        />
      )}

      {/* LIST */}
      {items.length === 0 ? (
        <div className="px-6 py-10 text-sm text-zinc-500">
          No education entries yet.
        </div>
      ) : (
        <div className="divide-y divide-zinc-200">
          {items.map((edu) => (
            <div key={edu.id} className="px-6 py-5">
              <EducationItem education={edu} onEdit={setSelected} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
