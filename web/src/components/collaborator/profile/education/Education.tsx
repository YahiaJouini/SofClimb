import {
  useCreateEducation,
  useEducation,
  useUpdateEducation,
} from "@/hooks/query/collaborator/useEducation"
import EducationItem from "./EducationItem"
import type { Education } from "@/types/collaborator"
import { useState, useMemo } from "react"
import { EducationDialog } from "./EducationDialog"
import SectionHeader from "../SectionHeader"
import StatBadge from "@/components/collaborator/profile/StatBadge"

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
      <SectionHeader title="Education" onAdd={() => setCreateOpen(true)}>
        <StatBadge>{stats.count} entries</StatBadge>
        <StatBadge>{stats.institutions} institutions</StatBadge>
      </SectionHeader>

      {/* DIALOGS */}
      <EducationDialog
        mode="create"
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={(data) => createEducation(data)}
      />

      {selected && (
        <EducationDialog
          mode="update"
          open={!!selected}
          onOpenChange={(val) => {
            if (!val) setSelected(null)
          }}
          defaultValues={selected}
          onUpdate={(data) => updateEducation({ id: selected.id, data })}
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
