/**
 * Shared profile types used by both Talent Manager and Collaborator views.
 * Derived from the base Collaborator type via Pick.
 */
import type { Collaborator, CollaboratorTiny } from "./collaborator/collaborator"
import type { CollaboratorSkill } from "./collaborator/collaborator-skill"
import type { Experience } from "./collaborator/experience"
import type { Education } from "./collaborator/education"
import type { Certification } from "./collaborator/certification"

/** Enriched preview for popup dialogs — enough context to avoid page navigation. */
export type ProfilePreview = CollaboratorTiny & {
  bio?: string | null
  years_of_experience?: number | null
  skills_count?: number
}

/** Full profile for the dedicated profile page. */
export type ProfileFull = Collaborator & {
  current_position_title: string | null
  skills: CollaboratorSkill[]
  work_experiences: Experience[]
  educations: Education[]
  certifications: Certification[]
}
