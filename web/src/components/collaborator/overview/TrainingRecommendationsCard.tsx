import { Book1, ArrowRight2 } from "iconsax-react"
import { ChartCard } from "@/components/global/dashboard"
import { useNavigate } from "@tanstack/react-router"

type TrainingRecommendationsCardProps = {
  count: number
}

export function TrainingRecommendationsCard({
  count,
}: TrainingRecommendationsCardProps) {
  const navigate = useNavigate()

  if (count === 0) {
    return (
      <ChartCard
        title="Training Recommendations"
        icon={Book1}
        description="AI-curated learning paths"
      >
        <div className="flex h-full flex-col items-center justify-center gap-3 py-4">
          <div className="bg-primary/10 flex h-12 w-12 items-center justify-center rounded-full">
            <Book1
              size={24}
              color="currentColor"
              variant="Bold"
              className="text-primary"
            />
          </div>
          <div className="text-center">
            <p className="text-foreground text-sm font-medium">
              All caught up!
            </p>
            <p className="text-muted-foreground text-xs">
              No new training recommendations at this time
            </p>
          </div>
        </div>
      </ChartCard>
    )
  }

  return (
    <ChartCard
      title="Training Recommendations"
      icon={Book1}
      description="Courses to close your skill gaps"
    >
      <div className="flex h-full flex-col items-center justify-center gap-4 py-4">
        <div className="bg-primary/10 flex h-16 w-16 items-center justify-center rounded-full">
          <span className="text-primary text-2xl font-bold">{count}</span>
        </div>
        <p className="text-muted-foreground text-center text-xs">
          training courses available based on your skill gaps
        </p>
        <button
          type="button"
          onClick={() =>
            navigate({
              to: "/collaborator/training-catalog",
              search: () => ({
                page: 1,
                size: 10,
                search: null,
                categoryId: null,
                skill_id: null,
                training_type: null,
                openNow: true,
                tab: "browse" as const,
                status: null,
              }),
            })
          }
          className="text-primary inline-flex items-center gap-1 text-xs font-medium hover:underline"
        >
          Browse catalog
          <ArrowRight2 size={12} color="currentColor" />
        </button>
      </div>
    </ChartCard>
  )
}
