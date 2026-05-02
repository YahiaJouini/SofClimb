import { BaseDialog } from "@/components/global/BaseDialog"
import Loader from "@/components/svg/Loader"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useCollaboratorProfile } from "@/hooks/query/hr/useCollaboratorProfile"
import type { BaseDialogProps } from "@/types/dialog"
import {
  Award,
  Briefcase,
  Building,
  Calendar,
  Sms,
  Location,
  Call,
  User,
} from "iconsax-react"

type Props = {
  collaboratorId: string | null
} & BaseDialogProps

export function CandidateProfileDialog({
  collaboratorId,
  open,
  onOpenChange,
}: Props) {
  const { data: profile, isLoading } = useCollaboratorProfile(collaboratorId)

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Candidate Profile"
      description="Detailed overview of the collaborator's skills, experience, and background."
    >
      {isLoading ? (
        <div className="flex-center">
          <Loader />
        </div>
      ) : profile ? (
        <div className="flex flex-col gap-6 sm:gap-8">
          {/* Header section */}
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:gap-5 sm:text-left">
            <Avatar className="border-primary/10 h-20 w-20 shrink-0 border-2 shadow-sm sm:h-24 sm:w-24">
              <AvatarImage src={profile.image_url ?? undefined} />
              <AvatarFallback className="bg-primary/5 text-primary text-xl sm:text-2xl">
                {profile.first_name?.[0]}
                {profile.last_name?.[0]}
              </AvatarFallback>
            </Avatar>

            <div className="flex w-full min-w-0 flex-col items-center pt-1 sm:items-start">
              <h3 className="w-full truncate text-xl font-bold tracking-tight sm:text-2xl">
                {profile.first_name} {profile.last_name}
              </h3>
              <div className="mt-1 flex items-center gap-2">
                <Briefcase size="16" variant="Outline" color="currentColor" className="text-primary shrink-0" />
                <span className="text-foreground/80 truncate text-sm font-medium sm:text-base">
                  {profile.current_position_title ?? "No current position"}
                </span>
              </div>

              <div className="text-muted-foreground mt-4 grid w-full grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                {profile.email && (
                  <div className="hover:text-foreground flex min-w-0 items-center justify-center gap-2 transition-colors sm:justify-start">
                    <Sms size="16" variant="Outline" color="currentColor" className="text-primary/60 shrink-0" />
                    <span className="truncate">{profile.email}</span>
                  </div>
                )}
                {profile.phone_number && (
                  <div className="hover:text-foreground flex min-w-0 items-center justify-center gap-2 transition-colors sm:justify-start">
                    <Call size="16" variant="Outline" color="currentColor" className="text-primary/60 shrink-0" />
                    <span className="truncate">{profile.phone_number}</span>
                  </div>
                )}
                {(profile.city || profile.country) && (
                  <div className="hover:text-foreground flex min-w-0 items-center justify-center gap-2 transition-colors sm:justify-start">
                    <Location size="16" variant="Outline" color="currentColor" className="text-primary/60 shrink-0" />
                    <span className="truncate">
                      {[profile.city, profile.country]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </div>
                )}
                <div className="hover:text-foreground flex min-w-0 items-center justify-center gap-2 transition-colors sm:justify-start">
                  <Calendar size="16" variant="Outline" color="currentColor" className="text-primary/60 shrink-0" />
                  <span className="truncate">
                    {profile.years_of_experience ?? 0} years experience
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-6 sm:gap-8">
            {/* Bio */}
            {profile.bio && (
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <User size="16" variant="Outline" color="currentColor" className="text-primary shrink-0" />
                  <h4 className="text-foreground text-sm font-bold tracking-wider uppercase">
                    About Candidate
                  </h4>
                </div>
                <div className="bg-muted/30 border-border/50 rounded-xl border p-3 sm:p-4">
                  <p className="text-foreground/90 text-sm leading-relaxed break-words whitespace-pre-wrap">
                    {profile.bio}
                  </p>
                </div>
              </section>
            )}

            {/* Skills */}
            {profile.skills && profile.skills.length > 0 && (
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Award size="16" variant="Outline" color="currentColor" className="text-primary shrink-0" />
                  <h4 className="text-foreground text-sm font-bold tracking-wider uppercase">
                    Skills & Proficiency
                  </h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <Badge
                      key={skill.id}
                      variant="secondary"
                      className="bg-primary/5 hover:bg-primary/10 border-primary/10 text-primary px-2 py-1 text-xs transition-all sm:px-3 sm:text-sm"
                    >
                      {skill.name} • Lvl {skill.proficiency_level}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            {/* Experience */}
            {profile.work_experiences &&
              profile.work_experiences.length > 0 && (
                <section>
                  <div className="mb-4 flex items-center gap-2">
                    <Briefcase size="16" variant="Outline" color="currentColor" className="text-primary shrink-0" />
                    <h4 className="text-foreground text-sm font-bold tracking-wider uppercase">
                      Professional Experience
                    </h4>
                  </div>
                  <div className="before:bg-border/60 relative space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[17px] before:w-0.5">
                    {profile.work_experiences.map((exp) => (
                      <div
                        key={exp.id}
                        className="relative flex gap-3 sm:gap-4"
                      >
                        <div className="bg-background border-primary z-10 flex h-9 w-9 flex-none items-center justify-center rounded-full border-2 shadow-sm">
                          <Building size="16" variant="Outline" color="currentColor" className="text-primary" />
                        </div>
                        <div className="bg-muted/20 border-border/40 hover:border-primary/20 min-w-0 flex-1 rounded-xl border p-3 transition-all sm:p-4">
                          <div className="mb-2 flex flex-col justify-between gap-1 sm:flex-row sm:items-start sm:gap-2">
                            <p className="text-foreground font-bold break-words">
                              {exp.role}
                            </p>
                            <Badge
                              variant="outline"
                              className="w-fit shrink-0 text-[10px] font-bold tracking-tighter uppercase sm:text-xs"
                            >
                              {exp.start_date} — {exp.end_date ?? "Present"}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground flex items-center gap-1.5 truncate text-sm">
                            <Building size="14" variant="Outline" color="currentColor" className="shrink-0" />
                            <span className="truncate">{exp.company}</span>
                          </p>
                          {exp.description && (
                            <p className="text-muted-foreground mt-2 line-clamp-3 text-xs leading-relaxed break-words whitespace-pre-wrap">
                              {exp.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
          </div>
        </div>
      ) : (
        <div className="text-muted-foreground py-12 text-center">
          <User size="48" variant="Outline" color="currentColor" className="mx-auto mb-3 opacity-20" />
          <p>Candidate profile not found.</p>
        </div>
      )}
    </BaseDialog>
  )
}
