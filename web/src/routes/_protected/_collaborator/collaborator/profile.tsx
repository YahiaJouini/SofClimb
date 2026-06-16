import Certification from "@/components/collaborator/profile/certification/Certification"
import Education from "@/components/collaborator/profile/education/Education"
import Experience from "@/components/collaborator/profile/experience/Experience"
import Training from "@/components/collaborator/profile/training/Training"
import { LeftSection } from "@/components/collaborator/profile/LeftSection"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/profile",
)({
  staticData: { title: "My Profile" },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex w-full flex-col gap-6 md:flex-row">
      <LeftSection />

      <div className="flex flex-1 flex-col gap-6">
        <Experience />
        <Education />
        <Certification />
        <Training />
      </div>
    </div>
  )
}
