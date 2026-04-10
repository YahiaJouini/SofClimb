import {
  useCreateExperience,
  useExperiences,
  useUpdateExperience,
} from "@/hooks/query/collaborator/experience"
import ExperienceItem from "./ExperienceItem"
import type { Experience } from "@/types/collaborator"
import { useState } from "react"
import { ExperienceDialog } from "./ExperienceDialog"
import { Button } from "@/components/ui/button"

export default function Experience() {
  const { data: items, isLoading, isError } = useExperiences()
  const [createOpen, setCreateOpen] = useState(false)
  const [selected, setSelected] = useState<Experience | null>(null)
  const { mutateAsync: createExperience } = useCreateExperience()
  const { mutateAsync: updateExperience } = useUpdateExperience()

  if (isLoading)
    return <div className="p-4 text-sm text-zinc-500">Loading...</div>
  if (isError || typeof items === "undefined")
    return <div className="p-4 text-sm text-red-500">Something went wrong</div>

  return (
    <div className="divide-y divide-zinc-100">
      <Button onClick={() => setCreateOpen(true)}>Add Experience</Button>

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

      {items.map((exp) => (
        <ExperienceItem key={exp.id} experience={exp} onEdit={setSelected} />
      ))}
    </div>
  )
}
