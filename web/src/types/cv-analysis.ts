// Types for CV analysis API response — mirrors the backend CVAnalysisOut schema exactly.

export type CVSkills = {
  technical: string[]
  soft: string[]
  tools: string[]
}

export type CVExperience = {
  title: string
  company: string
  duration_months: number
  description: string
}

export type CVAnalysis = {
  name: string
  email: string
  phone: string
  summary: string
  skills: CVSkills
  experience: CVExperience[]
  education: string[]
  certifications: string[]
  languages: string[]
  profile_score: number
}
