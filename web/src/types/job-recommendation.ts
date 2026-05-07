// TypeScript types mirroring backend JobRecommendationResponse schema exactly.

export type CandidateSkills = {
  technical: string[]
  tools: string[]
  soft: string[]
}

export type JobRecommendationRequest = {
  skills: CandidateSkills
  experience_years: number
  summary?: string
}

export type JobExplanationRequest = {
  job_title: string
  job_description: string
  required_skills: string[]
  candidate_skills: CandidateSkills
  experience_years: number
  candidate_summary?: string
}

export type ProfileAnalysis = {
  seniority: string
  domains: string[]
  strengths: string[]
  summary: string
}

export type ScoredJob = {
  title: string
  score: number
  required_skills: string[]
  tools: string[]
  description: string
  why_this_job_fits: string
  missing_skills: string[]
}

export type JobRecommendationResponse = {
  profile: ProfileAnalysis
  jobs: ScoredJob[]
}

export type JobExplanationResponse = {
  explanation: string
}
