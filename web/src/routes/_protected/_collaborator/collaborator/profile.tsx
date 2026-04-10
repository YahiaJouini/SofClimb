import Experience from "@/components/collaborator/profile/experience/Experience"
import { LeftSection } from "@/components/collaborator/profile/LeftSection"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/profile",
)({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex w-full flex-row gap-6">
      <LeftSection />

      <div className="flex flex-1 flex-col gap-6">
        <Experience />
      </div>
    </div>
  )
}
