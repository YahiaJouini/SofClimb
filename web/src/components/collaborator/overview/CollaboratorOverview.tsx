import { Profile2User, StatusUp, Task, Book1 } from "iconsax-react"
import { useCollaboratorOverview } from "@/hooks/query/collaborator/useCollaboratorOverview"
import { StatCard } from "@/components/global/dashboard"
import { ProfileCompletionCard } from "./ProfileCompletionCard"
import { SkillsSummaryCard } from "./SkillsSummaryCard"
import { SkillGapRadar } from "./SkillGapRadar"
import { ApplicationsStatusCard } from "./ApplicationsStatusCard"
import { CurrentAssignmentCard } from "./CurrentAssignmentCard"
import { TrainingRecommendationsCard } from "./TrainingRecommendationsCard"
import { CollaboratorOverviewSkeleton } from "./CollaboratorOverviewSkeleton"

export function CollaboratorOverview() {
  const { data, isLoading } = useCollaboratorOverview()

  if (isLoading || !data) {
    return <CollaboratorOverviewSkeleton />
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Row 1: Key stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Profile Completion"
          value={`${data.profile_completion.percentage}%`}
          icon={Profile2User}
          description={`${data.profile_completion.completed_sections}/${data.profile_completion.total_sections} sections`}
        />
        <StatCard
          title="Skills"
          value={data.skills_summary.total_skills}
          icon={StatusUp}
          description={`${Object.keys(data.skills_summary.by_proficiency).length} proficiency levels`}
        />
        <StatCard
          title="Applications"
          value={data.applications.total}
          icon={Task}
          description={`${data.applications.pending} pending`}
        />
        <StatCard
          title="Training Available"
          value={data.training_recommendations_count}
          icon={Book1}
          description="Skill-gap courses"
        />
      </div>

      {/* Row 2: Profile completion + Current assignment */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ProfileCompletionCard data={data.profile_completion} />
        <CurrentAssignmentCard data={data.current_assignment} />
        <TrainingRecommendationsCard
          count={data.training_recommendations_count}
        />
      </div>

      {/* Row 3: Skills summary + Skill gap radar */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SkillsSummaryCard data={data.skills_summary} />
        <SkillGapRadar data={data.skill_gap} />
      </div>

      {/* Row 4: Applications breakdown */}
      <ApplicationsStatusCard data={data.applications} />
    </div>
  )
}
