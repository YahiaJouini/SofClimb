import type { Icon } from "iconsax-react"
import {
  Briefcase,
  Sms,
  Call,
  Location,
  Calendar,
  Award,
  Building,
  User,
  Book1,
  Teacher,
  ShieldTick,
  ShieldSlash,
  ArrowLeft2,
  DocumentText,
} from "iconsax-react"
import { UserAvatar } from "@/components/global/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useRouter } from "@tanstack/react-router"
import { useProfileFull } from "@/hooks/query/useProfile"
import { getFileUrl } from "@/lib/file-url"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type Props = {
  collaboratorId: string
  /** When provided (Talent Manager view), renders a Verify/Unverify button next to each skill. */
  onVerifySkill?: (skillId: number, currentState: boolean) => Promise<void>
}

export function CollaboratorProfilePage({
  collaboratorId,
  onVerifySkill,
}: Props) {
  const router = useRouter()
  const { data: profile, isLoading, isError } = useProfileFull(collaboratorId)

  if (isLoading) {
    return (
      <div className="min-h-content-area flex flex-col gap-6">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
          <Skeleton className="h-28 w-28 rounded-full" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-7 w-56" />
            <Skeleton className="h-5 w-40" />
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  if (isError || !profile) {
    return (
      <div className="min-h-content-area flex flex-col gap-6">
        <div className="flex-center border-border rounded-xl border border-dashed py-16">
          <p className="text-muted-foreground text-sm">
            Profile not found or failed to load.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-content-area flex flex-col gap-6">
      {/* Back button */}
      <div>
        <Button
          variant="ghost"
          onClick={() => router.history.back()}
          className="gap-1.5 text-sm"
        >
          <ArrowLeft2 size="16" variant="Outline" color="currentColor" />
          Back
        </Button>
      </div>

      {/* Header Card */}
      <div className="main-card">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          <UserAvatar
            imageUrl={profile.image_url}
            firstName={profile.first_name}
            lastName={profile.last_name}
            className="border-primary/10 h-24 w-24 border-2 shadow-md sm:h-28 sm:w-28"
          />

          <div className="flex min-w-0 flex-1 flex-col items-center pt-1 sm:items-start">
            <h1 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
              {profile.first_name} {profile.last_name}
            </h1>

            {profile.current_position_title && (
              <div className="mt-1.5 flex items-center gap-2">
                <Briefcase
                  size="16"
                  variant="Outline"
                  color="currentColor"
                  className="text-primary shrink-0"
                />
                <span className="text-foreground/80 text-base font-medium">
                  {profile.current_position_title}
                </span>
              </div>
            )}

            {/* Contact grid */}
            <div className="text-muted-foreground mt-4 grid w-full grid-cols-1 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
              {profile.email && <InfoRow icon={Sms} text={profile.email} />}
              {profile.phone_number && (
                <InfoRow icon={Call} text={profile.phone_number} />
              )}
              {(profile.city || profile.country) && (
                <InfoRow
                  icon={Location}
                  text={[profile.city, profile.country]
                    .filter(Boolean)
                    .join(", ")}
                />
              )}
              <InfoRow
                icon={Calendar}
                text={`${profile.years_of_experience ?? 0} years experience`}
              />
            </div>

            {/* Links */}
            <div className="mt-3 flex flex-wrap gap-2">
              {profile.linkedin_url && (
                <Badge
                  variant="outline"
                  className="cursor-pointer text-xs"
                  onClick={() => window.open(profile.linkedin_url!, "_blank")}
                >
                  LinkedIn
                </Badge>
              )}
              {profile.github_url && (
                <Badge
                  variant="outline"
                  className="cursor-pointer text-xs"
                  onClick={() => window.open(profile.github_url!, "_blank")}
                >
                  GitHub
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Bio + Skills */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          {/* Bio */}
          {profile.bio && (
            <SectionCard icon={User} title="About">
              <p className="text-foreground/90 text-sm leading-relaxed whitespace-pre-wrap">
                {profile.bio}
              </p>
            </SectionCard>
          )}

          {/* Skills */}
          {profile.skills && profile.skills.length > 0 && (
            <SectionCard icon={Award} title="Skills & Proficiency">
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <div key={skill.id} className="flex items-center gap-1">
                    <Badge
                      variant="secondary"
                      className="bg-primary/5 hover:bg-primary/10 border-primary/10 text-primary px-3 py-1.5 text-sm transition-all"
                    >
                      {/* Verification shield indicator */}
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="mr-1.5 inline-flex shrink-0 items-center">
                              {skill.is_verified ? (
                                <ShieldTick
                                  size="14"
                                  variant="Bold"
                                  color="currentColor"
                                  className="text-success"
                                />
                              ) : (
                                <ShieldSlash
                                  size="14"
                                  variant="Bold"
                                  color="currentColor"
                                  className="text-muted-foreground"
                                />
                              )}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs">
                              {skill.is_verified
                                ? "Verified — counts toward match score"
                                : "Unverified — excluded from match score"}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      {skill.name}
                      <span className="text-primary/60 ml-1.5 text-xs">
                        Lvl {skill.proficiency_level}
                      </span>
                    </Badge>

                    {/* TM-only: Verify / Unverify action button */}
                    {onVerifySkill && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className={`h-7 w-7 shrink-0 rounded-md transition-colors ${
                                skill.is_verified
                                  ? "text-success hover:bg-destructive/10 hover:text-destructive"
                                  : "text-muted-foreground hover:bg-success/10 hover:text-success"
                              }`}
                              onClick={() =>
                                onVerifySkill(skill.id, skill.is_verified)
                              }
                            >
                              <span className="sr-only">
                                {skill.is_verified
                                  ? "Unverify skill"
                                  : "Verify skill"}
                              </span>
                              {skill.is_verified ? (
                                <ShieldSlash
                                  size="15"
                                  variant="Bold"
                                  color="currentColor"
                                />
                              ) : (
                                <ShieldTick
                                  size="15"
                                  variant="Bold"
                                  color="currentColor"
                                />
                              )}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs">
                              {skill.is_verified
                                ? "Click to mark as unverified"
                                : "Click to verify this skill"}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {/* Work Experience */}
          {profile.work_experiences && profile.work_experiences.length > 0 && (
            <SectionCard icon={Briefcase} title="Professional Experience">
              <div className="before:bg-border/60 relative space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[17px] before:w-0.5">
                {profile.work_experiences.map((exp) => (
                  <div key={exp.id} className="relative flex gap-3.5">
                    <div className="bg-background border-primary z-10 flex h-9 w-9 flex-none items-center justify-center rounded-full border-2 shadow-sm">
                      <Building
                        size="16"
                        variant="Outline"
                        color="currentColor"
                        className="text-primary"
                      />
                    </div>
                    <div className="bg-muted/20 border-border/40 hover:border-primary/20 min-w-0 flex-1 rounded-xl border p-4 transition-all">
                      <div className="mb-2 flex flex-col justify-between gap-1 sm:flex-row sm:items-start">
                        <p className="text-foreground font-bold">{exp.role}</p>
                        <Badge
                          variant="outline"
                          className="w-fit shrink-0 text-[10px] font-bold tracking-tighter uppercase"
                        >
                          {exp.start_date} — {exp.end_date ?? "Present"}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground flex items-center gap-1.5 truncate text-sm">
                        <Building
                          size="14"
                          variant="Outline"
                          color="currentColor"
                          className="shrink-0"
                        />
                        <span className="truncate">{exp.company}</span>
                      </p>
                      {exp.description && (
                        <p className="text-muted-foreground mt-2 line-clamp-3 text-xs leading-relaxed whitespace-pre-wrap">
                          {exp.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}
        </div>

        {/* Right Column: Education + Certifications */}
        <div className="flex flex-col gap-6">
          {/* Education */}
          {profile.educations && profile.educations.length > 0 && (
            <SectionCard icon={Book1} title="Education">
              <div className="space-y-3">
                {profile.educations.map((edu) => (
                  <div
                    key={edu.id}
                    className="bg-muted/20 border-border/40 rounded-lg border p-3"
                  >
                    <p className="text-foreground text-sm font-semibold">
                      {edu.degree}
                    </p>
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      {edu.institution}
                    </p>
                    <p className="text-muted-foreground mt-1 text-[10px] font-medium tracking-wider uppercase">
                      {edu.start_date} — {edu.end_date ?? "Present"}
                    </p>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {/* Certifications */}
          {profile.certifications && profile.certifications.length > 0 && (
            <SectionCard icon={Teacher} title="Certifications">
              <div className="space-y-3">
                {profile.certifications.map((cert) => (
                  <div
                    key={cert.id}
                    className="bg-muted/20 border-border/40 rounded-lg border p-3"
                  >
                    <p className="text-foreground text-sm font-semibold">
                      {cert.title}
                    </p>
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      {cert.issuer}
                    </p>
                    <p className="text-muted-foreground mt-1 text-[10px] font-medium tracking-wider uppercase">
                      Issued {cert.issue_date}
                      {cert.expiration_date
                        ? ` · Expires ${cert.expiration_date}`
                        : ""}
                    </p>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {/* CV / Resume */}
          {profile.cv_url && (
            <SectionCard icon={DocumentText} title="CV / Resume">
              <div className="flex flex-col gap-3">
                <div className="border-border overflow-hidden rounded-lg border">
                  <iframe
                    src={`${getFileUrl(profile.cv_url)}#toolbar=0&view=FitH`}
                    title="CV Preview"
                    className="h-[70vh] w-full border-0 bg-white"
                  />
                </div>
                <a
                  href={getFileUrl(profile.cv_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                >
                  <Button variant="outline" size="sm" className="w-full gap-2">
                    <DocumentText
                      size="14"
                      variant="Outline"
                      color="currentColor"
                    />
                    Download CV
                  </Button>
                </a>
              </div>
            </SectionCard>
          )}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Internal sub-components
// ---------------------------------------------------------------------------

function SectionCard({
  icon: IconComp,
  title,
  children,
}: {
  icon: Icon
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="main-card">
      <div className="mb-4 flex items-center gap-2">
        <IconComp
          size="16"
          variant="Outline"
          color="currentColor"
          className="text-primary shrink-0"
        />
        <h3 className="text-foreground text-sm font-bold tracking-wider uppercase">
          {title}
        </h3>
      </div>
      {children}
    </div>
  )
}

function InfoRow({ icon: IconComp, text }: { icon: Icon; text: string }) {
  return (
    <div className="hover:text-foreground flex min-w-0 items-center gap-2 transition-colors">
      <IconComp
        size="16"
        variant="Outline"
        color="currentColor"
        className="text-primary/60 shrink-0"
      />
      <span className="truncate">{text}</span>
    </div>
  )
}
