import {
  useCreateExperience,
  useExperiences,
  useUpdateExperience,
  useDeleteExperience,
} from "@/hooks/query/collaborator/useExperience"
import ExperienceItem from "./ExperienceItem"
import type { Experience } from "@/types/collaborator"
import { useState, useMemo } from "react"
import { ExperienceDialog } from "./ExperienceDialog"
import SectionHeader from "../SectionHeader"
import ProfileSectionCard from "../ProfileSectionCard"
import StatBadge from "../StatBadge"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { toast } from "sonner"
import { ProfileSectionSkeleton } from "@/components/skeleton/ProfileSkeleton"

export default function Experience() {
  const { data: items, isLoading, isError } = useExperiences()
  const [createOpen, setCreateOpen] = useState(false)
  const [selected, setSelected] = useState<Experience | null>(null)
  const [deletingId, setDeletingId] = useState<Experience["id"] | null>(null)
  const { mutateAsync: createExperience } = useCreateExperience()
  const { mutateAsync: updateExperience } = useUpdateExperience()
  const { mutateAsync: deleteExperience } = useDeleteExperience()

  const stats = useMemo(() => {
    if (!items || items.length === 0) {
      return { count: 0, companies: 0, years: 0 }
    }

    const companies = new Set(items.map((e) => e.company)).size

    const years = items.reduce((acc, exp) => {
      const start = new Date(exp.start_date).getTime()
      const end = exp.end_date ? new Date(exp.end_date).getTime() : Date.now()

      return acc + (end - start)
    }, 0)

    return {
      count: items.length,
      companies,
      years: Math.floor(years / (1000 * 60 * 60 * 24 * 365)),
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
      <SectionHeader title="Work experiences" onAdd={() => setCreateOpen(true)}>
        <StatBadge>{stats.count} work experiences</StatBadge>
        <StatBadge>{stats.years} years</StatBadge>
        <StatBadge>{stats.companies} companies</StatBadge>
      </SectionHeader>

      {/* DIALOGS */}
      <ExperienceDialog
        mode="create"
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={(data) => createExperience(data)}
      />

      {selected && (
        <ExperienceDialog
          mode="update"
          open={!!selected}
          onOpenChange={(val) => {
            if (!val) setSelected(null)
          }}
          defaultValues={selected}
          onUpdate={(data) => updateExperience({ id: selected.id, data })}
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
            await deleteExperience(deletingId)
            toast.success("Experience deleted")
          } catch (e: any) {
            toast.error(e?.response?.data?.message || "Something went wrong.")
          }
        }}
      />

      {/* LIST */}
      {items.length === 0 ? (
        <div className="py-4 text-center text-sm text-zinc-500">
          No work experiences yet.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((exp) => (
            <ExperienceItem
              key={exp.id}
              experience={exp}
              onEdit={setSelected}
              onDelete={(exp) => setDeletingId(exp.id)}
            />
          ))}
        </div>
      )}
    </ProfileSectionCard>
  )
}
