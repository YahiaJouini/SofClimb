import { useCollaborator } from "@/hooks/query/collaborator/useCollaborator"
import { ProfileCard } from "./ProfileCard"
import { AboutCard } from "./AboutCard"
import { ContactCard } from "./ContactCard"
import { CvCard } from "./CvCard"

export function LeftSection() {
  const { data: collaborator, isLoading, isError } = useCollaborator()

  if (isLoading)
    return (
      <div className="flex w-[30%] flex-col gap-4 border-r pr-6 text-sm text-zinc-500">
        Loading profile...
      </div>
    )

  if (isError || !collaborator)
    return (
      <div className="flex w-[30%] flex-col gap-4 border-r pr-6 text-sm text-red-500">
        Something went wrong
      </div>
    )

  return (
    <div className="flex w-[30%] flex-col gap-5 border-r pr-6">
      <ProfileCard collaborator={collaborator} />
      <AboutCard collaborator={collaborator} />
      <ContactCard collaborator={collaborator} />
      <CvCard collaborator={collaborator} />
    </div>
  )
}
