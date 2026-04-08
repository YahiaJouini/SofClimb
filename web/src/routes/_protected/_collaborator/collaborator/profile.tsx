import Experience from '@/components/collaborator/profile/Experience'
import { LeftSection } from '@/components/collaborator/profile/LeftSection'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_protected/_collaborator/collaborator/profile',
)({
  component: RouteComponent,
})

function RouteComponent() {
  return  (
    <div className="flex flex-row w-full gap-6">
      <LeftSection />
      
      <div className="flex-1 flex flex-col gap-6">
            <Experience />
      </div>
    </div>
  )
}
