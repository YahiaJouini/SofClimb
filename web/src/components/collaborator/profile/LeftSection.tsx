import { useCollaborator } from "@/hooks/queries/collaborator/useCollaborator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function LeftSection() {
  const { data: collaborator, isLoading, isError } = useCollaborator()

  if (isLoading) return <div className="w-[30%] border-r pr-6 flex flex-col gap-4 text-sm text-zinc-500">Loading profile...</div>
  if (isError || !collaborator) return <div className="w-[30%] border-r pr-6 flex flex-col gap-4 text-sm text-red-500">Something went wrong</div>

  const initials = `${collaborator.first_name[0]}${collaborator.last_name[0]}`

  return (
    <div className="w-[30%] border-r pr-6 flex flex-col gap-4">
      <h2 className="text-xl font-bold tracking-tight">Profile</h2>
      <div className="flex flex-col items-center p-6 border rounded-xl bg-card text-card-foreground shadow-sm">
        <Avatar className="h-24 w-24 mb-4">
          <AvatarImage src={collaborator.image_url} alt={collaborator.first_name} />
          <AvatarFallback className="text-2xl bg-primary/10 text-primary font-medium">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="text-center space-y-1">
          <h3 className="font-semibold text-lg">
            {collaborator.first_name} {collaborator.last_name}
          </h3>
          <p className="text-sm text-muted-foreground capitalize">
            {collaborator.system_role.toLowerCase().replace("_", " ")}
          </p>
        </div>
      </div>
    </div>
  )
}
