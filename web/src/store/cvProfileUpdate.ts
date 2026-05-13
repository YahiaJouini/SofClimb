import { create } from "zustand"
import type { EducationType } from "@/schema/education"
import type { ExperienceType } from "@/schema/experience"
import type { CertificationType } from "@/schema/certification"
import type { TrainingType } from "@/schema/training"
import type { CVParseResult, MappedSkill } from "@/types/cv-parse"

// ── Step definitions ─────────────────────────────────────────────────────────

export const CV_UPDATE_STEPS = [
  "upload",
  "basic-info",
  "profile-review",
  "skill-mapping",
  "finalization",
] as const

export type CvUpdateStep = (typeof CV_UPDATE_STEPS)[number]

// ── Mapped skill with proficiency (user-editable) ────────────────────────────

export type UpdateMappedSkill = MappedSkill & {
  proficiency_level: number
  alreadyOwned?: boolean
}

// ── Unmapped skill resolution ────────────────────────────────────────────────

export type UnmappedSkillAction = "pending" | "remap" | "request"

export type UpdateUnmappedSkill = {
  name: string
  action: UnmappedSkillAction
  remapped_skill_id?: number
  remapped_skill_name?: string
}

// ── Store shape ──────────────────────────────────────────────────────────────

type CvProfileUpdateState = {
  isOpen: boolean // Optional: we might control this via local state, but store is fine
  step: CvUpdateStep
  cvUrl: string | null

  // Extracted simple info
  extractedInfo: {
    first_name: string
    last_name: string
    phone?: string
    bio?: string
    linkedin_url?: string
    github_url?: string
  }

  // CV-parsed data (populated after parse response)
  educations: EducationType[]
  experiences: ExperienceType[]
  certifications: CertificationType[]
  trainings: TrainingType[]

  // Skill mapping
  mappedSkills: UpdateMappedSkill[]
  unmappedSkills: UpdateUnmappedSkill[]

  // Actions — navigation
  setIsOpen: (isOpen: boolean) => void
  setStep: (step: CvUpdateStep) => void
  goNext: () => void
  goBack: () => void

  // Actions — data
  setExtractedInfo: (info: { first_name: string; last_name: string; phone?: string; bio?: string; linkedin_url?: string; github_url?: string }) => void
  setCvUrl: (url: string) => void
  setCvParseResult: (result: CVParseResult) => void

  // Actions — profile sections CRUD
  setEducations: (items: EducationType[]) => void
  addEducation: (item: EducationType) => void
  updateEducation: (index: number, item: EducationType) => void
  removeEducation: (index: number) => void

  setExperiences: (items: ExperienceType[]) => void
  addExperience: (item: ExperienceType) => void
  updateExperience: (index: number, item: ExperienceType) => void
  removeExperience: (index: number) => void

  setCertifications: (items: CertificationType[]) => void
  addCertification: (item: CertificationType) => void
  updateCertification: (index: number, item: CertificationType) => void
  removeCertification: (index: number) => void

  setTrainings: (items: TrainingType[]) => void
  addTraining: (item: TrainingType) => void
  updateTraining: (index: number, item: TrainingType) => void
  removeTraining: (index: number) => void

  // Actions — skills
  setMappedSkills: (skills: UpdateMappedSkill[]) => void
  updateSkillProficiency: (skillId: number, level: number) => void
  removeMapping: (skillId: number) => void

  setUnmappedSkills: (skills: UpdateUnmappedSkill[]) => void
  resolveUnmapped: (
    name: string,
    action: UnmappedSkillAction,
    remappedId?: number,
    remappedName?: string,
  ) => void

  // Reset
  reset: () => void
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const toDateStr = (d?: string | null): string => d ?? ""

function mapCvToFormData(result: CVParseResult) {
  const educations: EducationType[] = result.educations.map((e) => ({
    degree: e.degree,
    institution: e.institution,
    start_date: toDateStr(e.start_date),
    end_date: toDateStr(e.end_date),
    is_current: e.is_current ?? false,
    description: e.description ?? "",
  }))

  const experiences: ExperienceType[] = result.experiences.map((e) => ({
    role: e.role,
    company: e.company,
    start_date: toDateStr(e.start_date),
    end_date: toDateStr(e.end_date),
    is_current: e.is_current ?? false,
    description: e.description ?? "",
    company_address: e.company_address ?? "",
    company_website: e.company_website ?? "",
  }))

  const certifications: CertificationType[] = result.certifications.map(
    (c) => ({
      title: c.title,
      issuer: c.issuer,
      issue_date: toDateStr(c.issue_date),
      expiration_date: toDateStr(c.expiration_date),
    }),
  )

  const trainings: TrainingType[] = result.trainings.map((t) => ({
    title: t.title,
    location: t.location ?? "",
    start_date: toDateStr(t.start_date),
    end_date: toDateStr(t.end_date),
    description: t.description ?? "",
  }))

  const mappedSkills: UpdateMappedSkill[] = result.mapped_skills.map(
    (s) => ({
      ...s,
      proficiency_level: 1, // default
      alreadyOwned: s.already_owned,
    }),
  )

  const unmappedSkills: UpdateUnmappedSkill[] = result.unmapped_skills.map(
    (name) => ({
      name,
      action: "pending" as const,
    }),
  )

  return {
    educations,
    experiences,
    certifications,
    trainings,
    mappedSkills,
    unmappedSkills,
  }
}

// ── Initial state ────────────────────────────────────────────────────────────

const INITIAL_STATE = {
  isOpen: false,
  step: "upload" as CvUpdateStep,
  cvUrl: null as string | null,
  extractedInfo: { first_name: "", last_name: "", phone: "", bio: "", linkedin_url: "", github_url: "" },
  educations: [] as EducationType[],
  experiences: [] as ExperienceType[],
  certifications: [] as CertificationType[],
  trainings: [] as TrainingType[],
  mappedSkills: [] as UpdateMappedSkill[],
  unmappedSkills: [] as UpdateUnmappedSkill[],
}

// ── Store ────────────────────────────────────────────────────────────────────

export const useCvProfileUpdateStore = create<CvProfileUpdateState>((set, get) => ({
  ...INITIAL_STATE,

  setIsOpen: (isOpen) => set({ isOpen }),
  setStep: (step) => set({ step }),

  goNext: () => {
    const { step } = get()
    const idx = CV_UPDATE_STEPS.indexOf(step)
    if (idx >= 0 && idx < CV_UPDATE_STEPS.length - 1) {
      set({ step: CV_UPDATE_STEPS[idx + 1] })
    }
  },

  goBack: () => {
    const { step } = get()
    const idx = CV_UPDATE_STEPS.indexOf(step)
    if (idx > 0) {
      set({ step: CV_UPDATE_STEPS[idx - 1] })
    }
  },

  // Data setters
  setExtractedInfo: (info) => set({ extractedInfo: info }),
  setCvUrl: (url) => set({ cvUrl: url }),

  setCvParseResult: (result) => {
    const data = mapCvToFormData(result)
    set({
      ...data,
      extractedInfo: {
        first_name: result.first_name,
        last_name: result.last_name,
        phone: result.phone,
        bio: result.bio,
        linkedin_url: result.linkedin_url,
        github_url: result.github_url,
      },
    })
  },

  // Education CRUD
  setEducations: (items) => set({ educations: items }),
  addEducation: (item) =>
    set((s) => ({ educations: [...s.educations, item] })),
  updateEducation: (index, item) =>
    set((s) => ({
      educations: s.educations.map((e, i) => (i === index ? item : e)),
    })),
  removeEducation: (index) =>
    set((s) => ({
      educations: s.educations.filter((_, i) => i !== index),
    })),

  // Experience CRUD
  setExperiences: (items) => set({ experiences: items }),
  addExperience: (item) =>
    set((s) => ({ experiences: [...s.experiences, item] })),
  updateExperience: (index, item) =>
    set((s) => ({
      experiences: s.experiences.map((e, i) => (i === index ? item : e)),
    })),
  removeExperience: (index) =>
    set((s) => ({
      experiences: s.experiences.filter((_, i) => i !== index),
    })),

  // Certification CRUD
  setCertifications: (items) => set({ certifications: items }),
  addCertification: (item) =>
    set((s) => ({ certifications: [...s.certifications, item] })),
  updateCertification: (index, item) =>
    set((s) => ({
      certifications: s.certifications.map((e, i) =>
        i === index ? item : e,
      ),
    })),
  removeCertification: (index) =>
    set((s) => ({
      certifications: s.certifications.filter((_, i) => i !== index),
    })),

  // Training CRUD
  setTrainings: (items) => set({ trainings: items }),
  addTraining: (item) =>
    set((s) => ({ trainings: [...s.trainings, item] })),
  updateTraining: (index, item) =>
    set((s) => ({
      trainings: s.trainings.map((e, i) => (i === index ? item : e)),
    })),
  removeTraining: (index) =>
    set((s) => ({
      trainings: s.trainings.filter((_, i) => i !== index),
    })),

  // Skill actions
  setMappedSkills: (skills) => set({ mappedSkills: skills }),
  updateSkillProficiency: (skillId, level) =>
    set((s) => ({
      mappedSkills: s.mappedSkills.map((sk) =>
        sk.skill_id === skillId ? { ...sk, proficiency_level: level } : sk,
      ),
    })),
  removeMapping: (skillId) =>
    set((s) => ({
      mappedSkills: s.mappedSkills.filter((sk) => sk.skill_id !== skillId),
    })),

  setUnmappedSkills: (skills) => set({ unmappedSkills: skills }),
  resolveUnmapped: (name, action, remappedId, remappedName) =>
    set((s) => ({
      unmappedSkills: s.unmappedSkills.map((u) =>
        u.name === name
          ? {
              ...u,
              action,
              remapped_skill_id: remappedId,
              remapped_skill_name: remappedName,
            }
          : u,
      ),
    })),

  reset: () => set(INITIAL_STATE),
}))
