import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { ProfileSectionSkeleton } from "@/components/skeleton/ProfileSkeleton"
import {
  useCreateExperience,
  useDeleteExperience,
  useExperiences,
  useUpdateExperience,
} from "@/hooks/query/collaborator/useExperience"
import type { Experience as ExperienceType } from "@/types/collaborator"
import { useMemo, useState } from "react"
import ProfileSectionCard from "../ProfileSectionCard"
import SectionHeader from "../SectionHeader"
import StatBadge from "../StatBadge"
import { ExperienceDialog } from "./ExperienceDialog"
import ExperienceItem from "./ExperienceItem"
import { Briefcase } from "iconsax-react"

export default function Experience() {
  const { data: items, isLoading, isError } = useExperiences()
  const [createOpen, setCreateOpen] = useState(false)
  const [selected, setSelected] = useState<ExperienceType | null>(null)
  const [deletingId, setDeletingId] = useState<ExperienceType["id"] | null>(
    null,
  )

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
    return (
      <ProfileSectionCard>
        <div className="text-destructive p-6 text-sm font-medium">
          Failed to load experiences.
        </div>
      </ProfileSectionCard>
    )
  }

  return (
    <ProfileSectionCard>
      {/* HEADER */}
      <SectionHeader title="Work Experiences" onAdd={() => setCreateOpen(true)}>
        <StatBadge>{stats.count} roles</StatBadge>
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
        onOpenChange={(val) => !val && setDeletingId(null)}
        resourceName="Experience"
        successMessage="Experience deleted"
        onConfirm={() => deleteExperience(deletingId!)}
      />

      {/* LIST */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <div className="bg-secondary text-muted-foreground flex size-12 items-center justify-center rounded-full">
            <Briefcase size="24" variant="Outline" color="currentColor" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">
            No work experiences documented yet.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-6 pt-2">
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
