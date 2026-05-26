import { Profile2User, TickCircle, InfoCircle } from "iconsax-react"
import { ChartCard, ProgressRing } from "@/components/global/dashboard"
import type { ProfileCompletion } from "@/types/collaborator/overview"

type ProfileCompletionCardProps = {
  data: ProfileCompletion
}

export function ProfileCompletionCard({ data }: ProfileCompletionCardProps) {
  if (data.percentage === 100) {
    return (
      <ChartCard
        title="Profile Completion"
        icon={Profile2User}
        description="Your profile is complete"
      >
        <div className="flex h-full flex-col items-center justify-center gap-3 py-4">
          <div className="bg-primary/10 flex h-12 w-12 items-center justify-center rounded-full">
            <TickCircle
              size={24}
              color="currentColor"
              variant="Bold"
              className="text-primary"
            />
          </div>
          <p className="text-foreground text-sm font-medium">
            All sections completed!
          </p>
          <p className="text-muted-foreground text-xs">
            Your profile is optimized for AI matching
          </p>
        </div>
      </ChartCard>
    )
  }

  return (
    <ChartCard
      title="Profile Completion"
      icon={Profile2User}
      description="Complete your profile for better matching"
    >
      <div className="flex h-full flex-col items-center gap-4 py-2">
        <ProgressRing
          value={data.percentage}
          size={120}
          strokeWidth={10}
          label="complete"
        />
        {data.missing_sections.length > 0 && (
          <div className="flex w-full flex-col gap-2">
            <p className="text-muted-foreground text-xs font-medium">
              Missing sections:
            </p>
            <ul className="flex flex-col gap-1">
              {data.missing_sections.map((section) => (
                <li key={section} className="flex items-center gap-2 text-xs">
                  <InfoCircle
                    size={12}
                    color="currentColor"
                    className="text-muted-foreground shrink-0"
                  />
                  <span className="text-foreground">{section}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </ChartCard>
  )
}
