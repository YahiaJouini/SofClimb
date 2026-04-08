import Experience from '@/components/collaborator/profile/Experience'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_protected/_collaborator/collaborator/profile',
)({
  component: RouteComponent,
})

function RouteComponent() {
  return  (
    <div>
        <Experience />
    </div>
  )
}
