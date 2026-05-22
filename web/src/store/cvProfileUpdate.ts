import { create } from "zustand"
import type { EducationType } from "@/schema/education"
import type { ExperienceType } from "@/schema/experience"
import type { CertificationType } from "@/schema/certification"
import type { TrainingType } from "@/schema/training"
import type { CVParseResult, MappedSkill } from "@/types/cv-parse"

// ── Step definitions ─────────────────────────────────────────────────────────

export const CV_UPDATE_STEPS = [
  "section-select",
  "upload",
  "basic-info",
  "profile-review",
  "skill-mapping",
  "finalization",
] as const

export type CvUpdateStep = (typeof CV_UPDATE_STEPS)[number]

// ── Section selection (update-specific) ──────────────────────────────────────

export type CvUpdateSection =
  | "basic-info"
  | "education"
  | "experience"
  | "certifications"
  | "trainings"
  | "skills"

export const ALL_CV_UPDATE_SECTIONS: CvUpdateSection[] = [
  "basic-info",
  "education",
  "experience",
  "certifications",
  "trainings",
  "skills",
]

export type SectionSelection = Record<CvUpdateSection, boolean>

const ALL_SELECTED: SectionSelection = {
  "basic-info": true,
  education: true,
  experience: true,
  certifications: true,
  trainings: true,
  skills: true,
}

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
  isOpen: boolean
  step: CvUpdateStep
  cvUrl: string | null

  // Section selection
  selectedSections: SectionSelection

  // Raw parse result (kept for selective population)
  rawParseResult: CVParseResult | null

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

  // Actions — section selection
  setSelectedSections: (sections: SectionSelection) => void
  toggleSection: (section: CvUpdateSection) => void
  applySelectedSections: () => void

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
  step: "section-select" as CvUpdateStep,
  cvUrl: null as string | null,
  selectedSections: { ...ALL_SELECTED } as SectionSelection,
  rawParseResult: null as CVParseResult | null,
  extractedInfo: { first_name: "", last_name: "", phone: "", bio: "", linkedin_url: "", github_url: "" },
  educations: [] as EducationType[],
  experiences: [] as ExperienceType[],
  certifications: [] as CertificationType[],
  trainings: [] as TrainingType[],
  mappedSkills: [] as UpdateMappedSkill[],
  unmappedSkills: [] as UpdateUnmappedSkill[],
}

// ── Step applicability helper ────────────────────────────────────────────────

function _isStepApplicable(
  step: CvUpdateStep,
  selectedSections: SectionSelection,
): boolean {
  switch (step) {
    case "section-select":
    case "upload":
    case "finalization":
      return true // always shown
    case "basic-info":
      return selectedSections["basic-info"]
    case "profile-review":
      return (
        selectedSections.education ||
        selectedSections.experience ||
        selectedSections.certifications ||
        selectedSections.trainings
      )
    case "skill-mapping":
      return selectedSections.skills
    default:
      return true
  }
}

// ── Store ────────────────────────────────────────────────────────────────────

export const useCvProfileUpdateStore = create<CvProfileUpdateState>((set, get) => ({
  ...INITIAL_STATE,

  setIsOpen: (isOpen) => set({ isOpen }),
  setStep: (step) => set({ step }),

  goNext: () => {
    const { step, selectedSections } = get()
    const idx = CV_UPDATE_STEPS.indexOf(step)
    if (idx < 0 || idx >= CV_UPDATE_STEPS.length - 1) return

    // Find next applicable step
    for (let i = idx + 1; i < CV_UPDATE_STEPS.length; i++) {
      const candidate = CV_UPDATE_STEPS[i]
      if (_isStepApplicable(candidate, selectedSections)) {
        set({ step: candidate })
        return
      }
    }
    // Fallback to finalization
    set({ step: "finalization" })
  },

  goBack: () => {
    const { step, selectedSections } = get()
    const idx = CV_UPDATE_STEPS.indexOf(step)
    if (idx <= 0) return

    // Find previous applicable step
    for (let i = idx - 1; i >= 0; i--) {
      const candidate = CV_UPDATE_STEPS[i]
      if (_isStepApplicable(candidate, selectedSections)) {
        set({ step: candidate })
        return
      }
    }
  },

  // Data setters
  setExtractedInfo: (info) => set({ extractedInfo: info }),
  setCvUrl: (url) => set({ cvUrl: url }),

  setCvParseResult: (result) => {
    // Store raw result — actual population happens in applySelectedSections
    set({ rawParseResult: result })
  },

  // Section selection
  setSelectedSections: (sections) => set({ selectedSections: sections }),
  toggleSection: (section) =>
    set((s) => ({
      selectedSections: {
        ...s.selectedSections,
        [section]: !s.selectedSections[section],
      },
    })),
  applySelectedSections: () => {
    const { rawParseResult, selectedSections: sel } = get()
    if (!rawParseResult) return

    const data = mapCvToFormData(rawParseResult)

    set({
      extractedInfo: sel["basic-info"]
        ? {
            first_name: rawParseResult.first_name,
            last_name: rawParseResult.last_name,
            phone: rawParseResult.phone,
            bio: rawParseResult.bio,
            linkedin_url: rawParseResult.linkedin_url,
            github_url: rawParseResult.github_url,
          }
        : INITIAL_STATE.extractedInfo,
      educations: sel.education ? data.educations : [],
      experiences: sel.experience ? data.experiences : [],
      certifications: sel.certifications ? data.certifications : [],
      trainings: sel.trainings ? data.trainings : [],
      mappedSkills: sel.skills ? data.mappedSkills : [],
      unmappedSkills: sel.skills ? data.unmappedSkills : [],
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
