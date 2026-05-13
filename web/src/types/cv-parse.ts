import type { CreateEducation, CreateExperience } from "./collaborator"
import type { CreateCertification } from "./collaborator/certification"
import type { CreateTraining } from "./collaborator/training"

export type MappedSkill = {
  skill_id: number
  skill_name: string
  extracted_name: string
  confidence: number
  already_owned: boolean
}

export type CVParseResult = {
  first_name: string
  last_name: string
  email: string
  phone: string
  bio: string
  linkedin_url: string
  github_url: string
  educations: CreateEducation[]
  experiences: CreateExperience[]
  certifications: CreateCertification[]
  trainings: CreateTraining[]
  mapped_skills: MappedSkill[]
  unmapped_skills: string[]
}
