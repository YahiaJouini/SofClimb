import {
  useCreateExperience,
  useExperiences,
  useUpdateExperience,
} from "@/hooks/query/collaborator/useExperience"
import ExperienceItem from "./ExperienceItem"
import type { Experience } from "@/types/collaborator"
import { useState, useMemo } from "react"
import { ExperienceDialog } from "./ExperienceDialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default function Experience() {
  const { data: items, isLoading, isError } = useExperiences()
  const [createOpen, setCreateOpen] = useState(false)
  const [selected, setSelected] = useState<Experience | null>(null)
  const { mutateAsync: createExperience } = useCreateExperience()
  const { mutateAsync: updateExperience } = useUpdateExperience()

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
            Work experiences
          </h2>

          <div className="mt-2 flex gap-2">
            <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600">
              {stats.count} work experiences
            </span>
            <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600">
              {stats.years} years
            </span>
            <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600">
              {stats.companies} companies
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
      <ExperienceDialog
        mode="create"
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={(data) => createExperience(data)}
      />

      {selected && (
        <ExperienceDialog
          mode="update"
          open={!!selected}
          onOpenChange={(val) => {
            if (!val) setSelected(null)
          }}
          defaultValues={selected}
          onSubmit={(data) => updateExperience({ id: selected.id, data })}
        />
      )}

      {/* LIST */}
      {items.length === 0 ? (
        <div className="px-6 py-10 text-sm text-zinc-500">
          No work experiences yet.
        </div>
      ) : (
        <div className="divide-y divide-zinc-200">
          {items.map((exp) => (
            <div key={exp.id} className="px-6 py-5">
              <ExperienceItem experience={exp} onEdit={setSelected} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
