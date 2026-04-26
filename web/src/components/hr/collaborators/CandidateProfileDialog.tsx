import { BaseDialog } from "@/components/global/BaseDialog"
import Loader from "@/components/svg/Loader"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useCollaboratorProfile } from "@/hooks/query/hr/useCollaboratorProfile"
import type { BaseDialogProps } from "@/types/dialog"
import { Award, Briefcase, Building2, Calendar, Mail, MapPin, Phone, User } from "lucide-react"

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
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 text-center sm:text-left">
            <Avatar className="h-20 w-20 sm:h-24 sm:w-24 border-2 border-primary/10 shadow-sm shrink-0">
              <AvatarImage src={profile.image_url ?? undefined} />
              <AvatarFallback className="text-xl sm:text-2xl bg-primary/5 text-primary">
                {profile.first_name?.[0]}
                {profile.last_name?.[0]}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex flex-col items-center sm:items-start pt-1 min-w-0 w-full">
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight truncate w-full">
                {profile.first_name} {profile.last_name}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <Briefcase className="h-4 w-4 text-primary shrink-0" />
                <span className="font-medium text-foreground/80 text-sm sm:text-base truncate">
                  {profile.current_position_title ?? "No current position"}
                </span>
              </div>
              
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm text-muted-foreground w-full">
                {profile.email && (
                  <div className="flex items-center justify-center sm:justify-start gap-2 hover:text-foreground transition-colors min-w-0">
                    <Mail className="h-4 w-4 text-primary/60 shrink-0" />
                    <span className="truncate">{profile.email}</span>
                  </div>
                )}
                {profile.phone_number && (
                  <div className="flex items-center justify-center sm:justify-start gap-2 hover:text-foreground transition-colors min-w-0">
                    <Phone className="h-4 w-4 text-primary/60 shrink-0" />
                    <span className="truncate">{profile.phone_number}</span>
                  </div>
                )}
                {(profile.city || profile.country) && (
                  <div className="flex items-center justify-center sm:justify-start gap-2 hover:text-foreground transition-colors min-w-0">
                    <MapPin className="h-4 w-4 text-primary/60 shrink-0" />
                    <span className="truncate">{[profile.city, profile.country].filter(Boolean).join(", ")}</span>
                  </div>
                )}
                <div className="flex items-center justify-center sm:justify-start gap-2 hover:text-foreground transition-colors min-w-0">
                  <Calendar className="h-4 w-4 text-primary/60 shrink-0" />
                  <span className="truncate">{profile.years_of_experience ?? 0} years experience</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-6 sm:gap-8">
            {/* Bio */}
            {profile.bio && (
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <User className="h-4 w-4 text-primary shrink-0" />
                  <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">
                    About Candidate
                  </h4>
                </div>
                <div className="bg-muted/30 p-3 sm:p-4 rounded-xl border border-border/50">
                  <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap break-words">
                    {profile.bio}
                  </p>
                </div>
              </section>
            )}

            {/* Skills */}
            {profile.skills && profile.skills.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <Award className="h-4 w-4 text-primary shrink-0" />
                  <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">
                    Skills & Proficiency
                  </h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <Badge 
                      key={skill.id} 
                      variant="secondary" 
                      className="px-2 sm:px-3 py-1 bg-primary/5 hover:bg-primary/10 border-primary/10 text-primary transition-all text-xs sm:text-sm"
                    >
                      {skill.name} • Lvl {skill.proficiency_level}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            {/* Experience */}
            {profile.work_experiences && profile.work_experiences.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Briefcase className="h-4 w-4 text-primary shrink-0" />
                  <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">
                    Professional Experience
                  </h4>
                </div>
                <div className="space-y-4 relative before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-0.5 before:bg-border/60">
                  {profile.work_experiences.map((exp) => (
                    <div key={exp.id} className="flex gap-3 sm:gap-4 relative">
                      <div className="flex-none h-9 w-9 rounded-full bg-background border-2 border-primary flex items-center justify-center z-10 shadow-sm">
                        <Building2 className="h-4 w-4 text-primary" />
                      </div>
                      <div className="bg-muted/20 p-3 sm:p-4 rounded-xl border border-border/40 flex-1 hover:border-primary/20 transition-all min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-2 mb-2">
                          <p className="font-bold text-foreground break-words">{exp.role}</p>
                          <Badge variant="outline" className="text-[10px] sm:text-xs uppercase font-bold tracking-tighter shrink-0 w-fit">
                            {exp.start_date} — {exp.end_date ?? "Present"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground flex items-center gap-1.5 truncate">
                          <Building2 className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{exp.company}</span>
                        </p>
                        {exp.description && (
                          <p className="text-xs text-muted-foreground mt-2 line-clamp-3 leading-relaxed break-words whitespace-pre-wrap">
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
        <div className="py-12 text-center text-muted-foreground">
          <User className="h-12 w-12 mx-auto mb-3 opacity-20" />
          <p>Candidate profile not found.</p>
        </div>
      )}
    </BaseDialog>
  )
}