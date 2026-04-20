import { Inbox, AlertCircle } from "lucide-react"

import Loader from "@/components/svg/Loader"
import { Badge } from "@/components/ui/badge"
import { useMySkills } from "@/hooks/query/collaborator/useCollaboratorSkills"

const PROFICIENCY_LABELS: Record<number, string> = {
  1: "Beginner",
  2: "Elementary",
  3: "Intermediate",
  4: "Advanced",
  5: "Expert",
}

export function MySkillsTab() {
  const { data: skills, isLoading, isError } = useMySkills()

  if (isLoading) {
    return (
      <div className="text-muted-foreground flex flex-1 flex-col items-center justify-center gap-3">
        <Loader />
        <span className="text-xs">Loading your skills...</span>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <AlertCircle className="h-6 w-6" />
        <span className="text-sm font-medium">
          Failed to load your skills.
        </span>
      </div>
    )
  }

  if (!skills || Object.keys(skills).length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
          <Inbox className="text-muted-foreground h-6 w-6" />
        </div>
        <div className="text-center">
          <p className="text-foreground text-sm font-semibold">
            No skills yet
          </p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            Head to the "Browse &amp; Add" tab to start building your skill
            profile.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="space-y-5">
        {Object.entries(skills).map(([category, categorySkills]) => (
          <div key={category}>
            <h3 className="text-muted-foreground mb-2 text-xs font-semibold uppercase tracking-wider">
              {category}
            </h3>
            <div
              className="grid gap-2"
              style={{
                gridTemplateColumns:
                  "repeat(auto-fill, minmax(14rem, 1fr))",
              }}
            >
              {categorySkills.map((skill) => (
                <div
                  key={skill.slug}
                  className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 transition-colors hover:bg-muted/40"
                >
                  <span className="min-w-0 truncate text-sm font-medium text-foreground">
                    {skill.name}
                  </span>
                  <Badge variant="outline" className="ml-2 shrink-0 text-[10px]">
                    {PROFICIENCY_LABELS[skill.proficiency_level] ??
                      `Lv.${skill.proficiency_level}`}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
