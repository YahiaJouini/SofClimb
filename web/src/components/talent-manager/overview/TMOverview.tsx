import { People, Briefcase, Timer1, Task } from "iconsax-react"
import { useTMOverview } from "@/hooks/query/talent-manager/useTMOverview"
import { StatCard } from "@/components/global/dashboard"
import { CapacityGauge } from "./CapacityGauge"
import { ApplicationsFunnel } from "./ApplicationsFunnel"
import { OpenRolesChart } from "./OpenRolesChart"
import { SkillDemandGap } from "./SkillDemandGap"
import { PendingActionsCard } from "./PendingActionsCard"
import { ProjectsDistribution } from "./ProjectsDistribution"
import { TMOverviewSkeleton } from "./TMOverviewSkeleton"

export function TMOverview() {
  const { data, isLoading } = useTMOverview()

  if (isLoading || !data) {
    return <TMOverviewSkeleton />
  }

  const totalApplications =
    data.applications_funnel.pending +
    data.applications_funnel.under_review +
    data.applications_funnel.approved +
    data.applications_funnel.rejected +
    data.applications_funnel.assigned +
    data.applications_funnel.withdrawn

  const totalProjects = Object.values(data.projects_by_status).reduce(
    (sum, count) => sum + count,
    0,
  )

  return (
    <div className="flex flex-col gap-6">
      {/* Row 1: Key stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Collaborators"
          value={data.talent_pool.total_collaborators}
          icon={People}
          description={`${data.talent_pool.unassigned} unassigned`}
        />
        <StatCard
          title="Utilization"
          value={`${data.capacity.utilization_percentage}%`}
          icon={Timer1}
          description={`${data.capacity.total_assigned_hours}h / ${data.capacity.total_available_hours}h`}
        />
        <StatCard
          title="Applications"
          value={totalApplications}
          icon={Task}
          description={`${data.applications_funnel.pending} pending review`}
        />
        <StatCard
          title="Projects"
          value={totalProjects}
          icon={Briefcase}
          description={`${data.projects_by_status.ACTIVE ?? 0} active`}
        />
      </div>

      {/* Row 2: Capacity gauge + Pending actions + Projects distribution */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <CapacityGauge data={data.capacity} />
        <PendingActionsCard data={data.pending_actions} />
        <ProjectsDistribution data={data.projects_by_status} />
      </div>

      {/* Row 3: Applications funnel + Open roles */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ApplicationsFunnel data={data.applications_funnel} />
        <OpenRolesChart data={data.open_roles} />
      </div>

      {/* Row 4: Skill demand gap (full width) */}
      <SkillDemandGap data={data.skill_demand_gap} />
    </div>
  )
}
