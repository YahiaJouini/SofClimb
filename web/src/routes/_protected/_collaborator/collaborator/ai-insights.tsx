import { createFileRoute } from "@tanstack/react-router"
import { useCollaborator } from "@/hooks/query/collaborator/useCollaborator"
import { useMySkills } from "@/hooks/query/collaborator/useCollaboratorSkills"
import { JobRecommendationPanel } from "@/components/collaborator/job-recommendation/JobRecommendationPanel"
import { PageHeader } from "@/components/global/PageHeader"
import ProfileSectionCard from "@/components/collaborator/profile/ProfileSectionCard"
import { Skeleton } from "@/components/ui/skeleton"
import { Lamp } from "iconsax-react"
import type { CandidateSkills } from "@/types/job-recommendation"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/ai-insights",
)({
  component: AiInsightsPage,
})

function AiInsightsPage() {
  const { data: collaborator, isLoading: profileLoading } = useCollaborator()
  const { data: skillsData, isLoading: skillsLoading } = useMySkills()

  const isLoading = profileLoading || skillsLoading

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3 pb-8">
          <Skeleton className="size-10 rounded-xl" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
        </div>
        <Skeleton className="h-52 w-full rounded-xl" />
      </div>
    )
  }

  if (!collaborator) {
    return (
      <ProfileSectionCard>
        <p className="text-destructive p-6 text-sm font-medium">
          Failed to load profile.
        </p>
      </ProfileSectionCard>
    )
  }

  // Map CollaboratorSkill[] → CandidateSkills
  // The skill category slug is used to bucket into technical / tools / soft.
  // Anything unrecognised goes into technical (the LLM handles the rest).
  const skills: CandidateSkills = {
    technical: [],
    tools: [],
    soft: [],
  }

  for (const s of skillsData?.items ?? []) {
    const slug = s.category?.slug?.toLowerCase() ?? ""
    const name = s.name

    if (slug.includes("tool") || slug.includes("platform") || slug.includes("devops")) {
      skills.tools.push(name)
    } else if (slug.includes("soft") || slug.includes("interpersonal") || slug.includes("leadership")) {
      skills.soft.push(name)
    } else {
      skills.technical.push(name)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="AI Insights"
        description="Personalised job recommendations powered by AI — ranked by your compatibility score."
        icon={Lamp}
      />

      <JobRecommendationPanel
        defaultSkills={skills}
        defaultExperienceYears={collaborator.years_of_experience ?? 0}
        defaultSummary={collaborator.bio ?? ""}
      />
    </div>
  )
}
