import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { ProfileSectionSkeleton } from "@/components/skeleton/ProfileSkeleton"
import {
  useCreateEducation,
  useDeleteEducation,
  useEducation,
  useUpdateEducation,
} from "@/hooks/query/collaborator/useEducation"
import type { Education } from "@/types/collaborator"
import { useMemo, useState } from "react"
import ProfileSectionCard from "../ProfileSectionCard"
import SectionHeader from "../SectionHeader"
import StatBadge from "../StatBadge"
import { EducationDialog } from "./EducationDialog"
import EducationItem from "./EducationItem"
import { Book } from "iconsax-react"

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
    return <ProfileSectionSkeleton />
  }

  if (isError || !items) {
    return (
      <ProfileSectionCard>
        <div className="text-destructive p-6 text-sm font-medium">
          Failed to load education entries.
        </div>
      </ProfileSectionCard>
    )
  }

  return (
    <ProfileSectionCard>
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

      <ConfirmDialog
        open={!!deletingId}
        onOpenChange={(val) => !val && setDeletingId(null)}
        resourceName="Education"
        successMessage="Education deleted"
        onConfirm={() => deleteEducation(deletingId!)}
      />

      {/* LIST */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <div className="bg-secondary text-muted-foreground flex size-12 items-center justify-center rounded-full">
            <Book size="24" variant="Outline" color="currentColor" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">
            No education entries documented yet.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-6 pt-2">
          {items.map((exp) => (
            <EducationItem
              key={exp.id}
              education={exp}
              onEdit={setSelected}
              onDelete={(exp) => setDeletingId(exp.id)}
            />
          ))}
        </div>
      )}
    </ProfileSectionCard>
  )
}
