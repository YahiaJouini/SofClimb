import { createFileRoute } from "@tanstack/react-router"

import { UnderConstruction } from "@/components/global/UnderConstruction"

export const Route = createFileRoute("/_protected/_hr/hr/positions")({
  staticData: { title: "Job Architecture" },
  component: HRPositionsPage,
})

function HRPositionsPage() {
  return <UnderConstruction />
}
