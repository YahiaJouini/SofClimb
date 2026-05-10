import type { Collaborator } from "../collaborator/collaborator"
import type { CollaboratorSkill } from "../collaborator/collaborator-skill"
import type { Experience } from "../collaborator/experience"
import type { Education } from "../collaborator/education"
import type { Certification } from "../collaborator/certification"

export type CollaboratorTiny = {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  image_url: string | null
  current_position_title: string | null
  mobility_status?: string | null
}

export type CollaboratorProfile = Collaborator & {
  current_position_title: string | null
  skills: CollaboratorSkill[]
  work_experiences: Experience[]
  educations: Education[]
  certifications: Certification[]
}
