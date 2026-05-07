import ProfileSectionCard from "@/components/collaborator/profile/ProfileSectionCard"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  User,
  Sms,
  Call,
  Code,
  MessageText,
  Briefcase,
  DocumentText,
  TickCircle,
  Global,
} from "iconsax-react"
import type { CVAnalysis } from "@/types/cv-analysis"
import { CVBadgeGroup } from "./CVBadgeGroup"
import { CVScore } from "./CVScore"
import { CVExperienceList } from "./CVExperienceList"
import {
  CVEducationList,
  CVCertificationList,
  CVLanguageList,
  CVSummaryText,
} from "./CVSimpleLists"


type Props = {
  data: CVAnalysis
  onReanalyse: () => void
}

type SectionProps = {
  title: string
  icon: React.ReactNode
  children: React.ReactNode
}

/** Internal: consistent section heading with an icon. */
function Section({ title, icon, children }: SectionProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">{icon}</span>
        <h3 className="text-foreground text-sm font-bold tracking-tight">{title}</h3>
      </div>
      {children}
    </div>
  )
}

/**
 * Read-only structured preview of the CV analysis result.
 *
 * Renders every field returned by the backend in a card-based layout
 * consistent with the rest of the Sofclimb profile UI.
 */
export function CVPreview({ data, onReanalyse }: Props) {
  const hasSkills =
    data.skills.technical.length > 0 ||
    data.skills.soft.length > 0 ||
    data.skills.tools.length > 0

  return (
    <div className="flex flex-col gap-4">
      {/* ── Header card ────────────────────────────────────────────────────── */}
      <ProfileSectionCard className="flex flex-col gap-4 p-6">
        {/* Name + re-analyse action */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-foreground text-xl font-bold leading-tight">
              {data.name || "Name not detected"}
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              {data.email && (
                <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                  <Sms size="14" variant="Outline" color="currentColor" />
                  {data.email}
                </span>
              )}
              {data.phone && (
                <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                  <Call size="14" variant="Outline" color="currentColor" />
                  {data.phone}
                </span>
              )}
            </div>
          </div>

          <Badge
            variant="secondary"
            className="cursor-pointer text-xs transition-opacity hover:opacity-70"
            onClick={onReanalyse}
          >
            <User size="12" variant="Outline" color="currentColor" />
            Re-analyse
          </Badge>
        </div>
      </ProfileSectionCard>

      {/* ── Profile score ───────────────────────────────────────────────────── */}
      <ProfileSectionCard className="flex flex-col gap-4 p-6">
        <h3 className="text-muted-foreground text-xs font-bold uppercase tracking-widest">
          Profile Score
        </h3>
        <CVScore score={data.profile_score} />
      </ProfileSectionCard>

      {/* ── Summary ────────────────────────────────────────────────────────── */}
      {data.summary && (
        <ProfileSectionCard className="flex flex-col gap-4 p-6">
          <Section
            title="Professional Summary"
            icon={<MessageText size="16" variant="Outline" color="currentColor" />}
          >
            <CVSummaryText summary={data.summary} />
          </Section>
        </ProfileSectionCard>
      )}

      {/* ── Skills ─────────────────────────────────────────────────────────── */}
      {hasSkills && (
        <ProfileSectionCard className="flex flex-col gap-5 p-6">
          <Section
            title="Skills"
            icon={<Code size="16" variant="Outline" color="currentColor" />}
          >
            <div className="flex flex-col gap-4">
              <CVBadgeGroup
                label="Technical"
                items={data.skills.technical}
                variant="secondary"
              />
              <CVBadgeGroup
                label="Tools & Platforms"
                items={data.skills.tools}
                variant="outline"
              />
              <CVBadgeGroup
                label="Soft Skills"
                items={data.skills.soft}
                variant="secondary"
              />
            </div>
          </Section>
        </ProfileSectionCard>
      )}

      {/* ── Experience ─────────────────────────────────────────────────────── */}
      {data.experience.length > 0 && (
        <ProfileSectionCard className="flex flex-col gap-4 p-6">
          <Section
            title="Work Experience"
            icon={<Briefcase size="16" variant="Outline" color="currentColor" />}
          >
            <CVExperienceList experience={data.experience} />
          </Section>
        </ProfileSectionCard>
      )}

      {/* ── Education · Certifications · Languages (combined card) ─────────── */}
      <ProfileSectionCard className="flex flex-col gap-5 p-6">
        {data.education.length > 0 && (
          <>
            <Section
              title="Education"
              icon={<DocumentText size="16" variant="Outline" color="currentColor" />}
            >
              <CVEducationList items={data.education} />
            </Section>
            <Separator />
          </>
        )}

        {data.certifications.length > 0 && (
          <>
            <Section
              title="Certifications"
              icon={<TickCircle size="16" variant="Outline" color="currentColor" />}
            >
              <CVCertificationList items={data.certifications} />
            </Section>
            <Separator />
          </>
        )}

        <Section
          title="Languages"
          icon={<Global size="16" variant="Outline" color="currentColor" />}
        >
          <CVLanguageList items={data.languages} />
        </Section>
      </ProfileSectionCard>
    </div>
  )
}
