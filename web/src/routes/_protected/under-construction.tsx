import { createFileRoute } from "@tanstack/react-router"
import { UnderConstruction } from "@/components/global/UnderConstruction"

export const Route = createFileRoute("/_protected/under-construction")({
  component: UnderConstructionPage,
})

function UnderConstructionPage() {
  return <UnderConstruction />
}
