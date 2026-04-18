import type { Skill } from "@/types/skill"

type Props = {
  skill: Skill
  action?: React.ReactNode
  showAdminTag?: boolean
}

export function SkillItem({ skill, action, showAdminTag }: Props) {
  return (
    <div className="border-border hover:bg-muted/30 flex items-center justify-between border-b p-4 transition-colors">
      <div className="space-y-1">
        <h3 className="text-sm leading-none font-semibold">{skill.name}</h3>
        {showAdminTag && skill.created_by_role === "ADMIN" && (
          <p className="text-[10px] font-medium text-amber-600">
            Managed by System
          </p>
        )}
      </div>

      <div className="flex items-center gap-4">{action}</div>
    </div>
  )
}
