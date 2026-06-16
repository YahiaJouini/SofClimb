import { useCollaborator } from "@/hooks/query/collaborator/useCollaborator"
import { ProfileCard } from "./ProfileCard"
import { AboutCard } from "./AboutCard"
import { ContactCard } from "./ContactCard"
import { CvCard } from "./CvCard"
import { LeftSectionSkeleton } from "@/components/skeleton/ProfileSkeleton"

export function LeftSection() {
  const { data: collaborator, isLoading, isError } = useCollaborator()

  if (isLoading) return <LeftSectionSkeleton />

  if (isError || !collaborator)
    return (
      <div className="text-destructive flex w-full flex-col gap-4 text-sm font-medium md:w-[30%] md:border-r md:pr-6">
        Failed to load profile.
      </div>
    )

  return (
    <div className="flex w-full flex-col gap-5 md:w-[30%] md:border-r md:pr-6">
      <ProfileCard collaborator={collaborator} />
      <AboutCard collaborator={collaborator} />
      <ContactCard collaborator={collaborator} />
      <CvCard collaborator={collaborator} />
    </div>
  )
}
