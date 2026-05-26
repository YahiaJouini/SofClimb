import { People, Briefcase, UserTick, Category2 } from "iconsax-react"
import { useAdminOverview } from "@/hooks/query/admin/useAdminOverview"
import { StatCard } from "@/components/global/dashboard"
import { UsersByRoleChart } from "./UsersByRoleChart"
import { UsersByDepartmentChart } from "./UsersByDepartmentChart"
import { OnboardingProgress } from "./OnboardingProgress"
import { RegistrationTrend } from "./RegistrationTrend"
import { AdminOverviewSkeleton } from "./AdminOverviewSkeleton"

export function AdminOverview() {
  const { data, isLoading } = useAdminOverview()

  if (isLoading || !data) {
    return <AdminOverviewSkeleton />
  }

  const totalUsers = Object.values(data.users_by_role).reduce(
    (sum, count) => sum + count,
    0,
  )
  const totalProjects = Object.values(data.projects_summary).reduce(
    (sum, count) => sum + count,
    0,
  )

  return (
    <div className="flex flex-col gap-6">
      {/* Row 1: Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Users"
          value={totalUsers}
          icon={People}
          description={`${data.users_by_role.COLLABORATOR ?? 0} collaborators`}
        />
        <StatCard
          title="Onboarded"
          value={data.onboarding.onboarded}
          icon={UserTick}
          description={`${data.onboarding.percentage}% completion`}
        />
        <StatCard
          title="Taxonomy"
          value={data.taxonomy.total_skills}
          icon={Category2}
          description={`${data.taxonomy.total_categories} categories`}
        />
        <StatCard
          title="Projects"
          value={totalProjects}
          icon={Briefcase}
          description={`${data.projects_summary.ACTIVE ?? 0} active`}
        />
      </div>

      {/* Row 2: Charts - Role distribution + Department breakdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <UsersByRoleChart data={data.users_by_role} />
        <UsersByDepartmentChart data={data.users_by_department} />
      </div>

      {/* Row 3: Onboarding + Registration trend */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <OnboardingProgress data={data.onboarding} />
        <div className="lg:col-span-2">
          <RegistrationTrend data={data.recent_registrations} />
        </div>
      </div>
    </div>
  )
}
