import {
  useCreateEducation,
  useEducation,
  useUpdateEducation,
  useDeleteEducation,
} from "@/hooks/query/collaborator/useEducation"
import EducationItem from "./EducationItem"
import type { Education } from "@/types/collaborator"
import { useState, useMemo } from "react"
import { EducationDialog } from "./EducationDialog"
import SectionHeader from "../SectionHeader"
import StatBadge from "@/components/collaborator/profile/StatBadge"
import { GlobalConfirmDialog } from "@/components/global/GlobalConfirmDialog"
import { toast } from "sonner"

export default function Education() {
  const { data: items, isLoading, isError } = useEducation()
  const [createOpen, setCreateOpen] = useState(false)
  const [selected, setSelected] = useState<Education | null>(null)
  const [deletingId, setDeletingId] = useState<Education["id"] | null>(null)
  const { mutateAsync: createEducation } = useCreateEducation()
  const { mutateAsync: updateEducation } = useUpdateEducation()
  const { mutateAsync: deleteEducation } = useDeleteEducation()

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

      <GlobalConfirmDialog
        open={!!deletingId}
        onOpenChange={(val) => {
          if (!val) setDeletingId(null)
        }}
        onConfirm={async () => {
          if (!deletingId) return
          try {
            await deleteEducation(deletingId)
            toast.success("Education deleted")
          } catch (e: any) {
            toast.error(e?.response?.data?.message || "Something went wrong.")
          }
        }}
      />

      {/* LIST */}
      {items.length === 0 ? (
        <div className="px-6 py-10 text-sm text-zinc-500">
          No education entries yet.
        </div>
      ) : (
        <div className="divide-y divide-zinc-200">
          {items.map((exp) => (
            <div key={exp.id} className="px-6 py-5">
              <EducationItem
                education={exp}
                onEdit={setSelected}
                onDelete={(exp) => setDeletingId(exp.id)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
