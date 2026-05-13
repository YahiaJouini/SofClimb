import { create } from "zustand"
import type { EducationType } from "@/schema/education"
import type { ExperienceType } from "@/schema/experience"
import type { CertificationType } from "@/schema/certification"
import type { TrainingType } from "@/schema/training"
import type { CVParseResult, MappedSkill } from "@/types/cv-parse"

// ── Step definitions ─────────────────────────────────────────────────────────

export const ONBOARDING_STEPS = [
  "setup-choice",
  "cv-upload",
  "basic-info",
  "profile-review",
  "skill-mapping",
  "finalization",
] as const

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number]

// ── Store mode ───────────────────────────────────────────────────────────────

export type StoreMode = "onboarding" | "update"

// ── Mapped skill with proficiency (user-editable) ────────────────────────────

export type OnboardingMappedSkill = MappedSkill & {
  proficiency_level: number
  alreadyOwned?: boolean
}

// ── Unmapped skill resolution ────────────────────────────────────────────────

export type UnmappedSkillAction = "pending" | "remap" | "request"

export type OnboardingUnmappedSkill = {
  name: string
  action: UnmappedSkillAction
  remapped_skill_id?: number
  remapped_skill_name?: string
}

// ── Store shape ──────────────────────────────────────────────────────────────

type OnboardingState = {
  mode: StoreMode
  step: OnboardingStep
  basicInfo: { first_name: string; last_name: string }
  setupMode: "cv" | "manual" | null
  cvUrl: string | null

  // CV-parsed data (populated after parse response)
  educations: EducationType[]
  experiences: ExperienceType[]
  certifications: CertificationType[]
  trainings: TrainingType[]

  // Skill mapping
  mappedSkills: OnboardingMappedSkill[]
  unmappedSkills: OnboardingUnmappedSkill[]

  // Actions — navigation
  setStep: (step: OnboardingStep) => void
  goNext: () => void
  goBack: () => void

  // Actions — data
  setBasicInfo: (info: { first_name: string; last_name: string }) => void
  setSetupMode: (mode: "cv" | "manual") => void
  setCvParseResult: (result: CVParseResult) => void
  setCvUrl: (url: string | null) => void
  setMode: (mode: StoreMode) => void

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
  setMappedSkills: (skills: OnboardingMappedSkill[]) => void
  updateSkillProficiency: (skillId: number, level: number) => void
  removeMapping: (skillId: number) => void

  setUnmappedSkills: (skills: OnboardingUnmappedSkill[]) => void
  resolveUnmapped: (
    name: string,
    action: UnmappedSkillAction,
    remappedId?: number,
    remappedName?: string,
  ) => void

  // Reset
  resetCvData: () => void
  resetForUpdate: () => void
  reset: () => void
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Convert ISO date string (YYYY-MM-DD) to the string format expected by Zod schemas */
const toDateStr = (d?: string | null): string => d ?? ""

/**
 * Returns the steps visible for a given setup mode and store mode.
 *
 * - **Onboarding + Manual**: setup-choice → basic-info
 * - **Onboarding + CV**: all steps
 * - **Update mode**: cv-upload → profile-review → skill-mapping → finalization
 */
export function getVisibleSteps(
  setupMode: "cv" | "manual" | null,
  mode: StoreMode = "onboarding",
): readonly OnboardingStep[] {
  if (mode === "update") {
    return ["cv-upload", "profile-review", "skill-mapping", "finalization"]
  }

  return ONBOARDING_STEPS.filter((s): s is OnboardingStep => {
    if (setupMode === "manual") {
      return s === "setup-choice" || s === "basic-info"
    }
    return true
  })
}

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

  const mappedSkills: OnboardingMappedSkill[] = result.mapped_skills.map(
    (s) => ({
      ...s,
      proficiency_level: 1, // default — user sets this
      alreadyOwned: s.already_owned,
    }),
  )

  const unmappedSkills: OnboardingUnmappedSkill[] = result.unmapped_skills.map(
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
  mode: "onboarding" as StoreMode,
  step: "setup-choice" as OnboardingStep,
  basicInfo: { first_name: "", last_name: "" },
  setupMode: null as "cv" | "manual" | null,
  cvUrl: null as string | null,
  educations: [] as EducationType[],
  experiences: [] as ExperienceType[],
  certifications: [] as CertificationType[],
  trainings: [] as TrainingType[],
  mappedSkills: [] as OnboardingMappedSkill[],
  unmappedSkills: [] as OnboardingUnmappedSkill[],
}

// ── Store ────────────────────────────────────────────────────────────────────

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  ...INITIAL_STATE,

  // Navigation
  setStep: (step) => set({ step }),

  goNext: () => {
    const { step, setupMode, mode } = get()
    const visible = getVisibleSteps(setupMode, mode)
    const idx = visible.indexOf(step)
    if (idx >= 0 && idx < visible.length - 1) {
      set({ step: visible[idx + 1] })
    }
  },

  goBack: () => {
    const { step, setupMode, mode } = get()
    const visible = getVisibleSteps(setupMode, mode)
    const idx = visible.indexOf(step)
    if (idx > 0) {
      set({ step: visible[idx - 1] })
    }
  },

  // Data setters
  setBasicInfo: (info) => set({ basicInfo: info }),
  setSetupMode: (mode) => set({ setupMode: mode }),
  setCvUrl: (url) => set({ cvUrl: url }),
  setMode: (mode) => set({ mode }),

  setCvParseResult: (result) => {
    const data = mapCvToFormData(result)
    set({
      ...data,
      basicInfo: {
        first_name: result.first_name,
        last_name: result.last_name,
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

  resetCvData: () =>
    set({
      educations: [],
      experiences: [],
      certifications: [],
      trainings: [],
      mappedSkills: [],
      unmappedSkills: [],
      cvUrl: null,
    }),

  resetForUpdate: () =>
    set({
      ...INITIAL_STATE,
      mode: "update",
      step: "cv-upload",
      setupMode: "cv",
    }),

  reset: () => set(INITIAL_STATE),
}))

