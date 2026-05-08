/**
 * Onboarding validation utilities.
 *
 * Runs Zod safeParse on every item in the onboarding store to detect
 * incomplete entries (e.g. missing start_date, missing degree).
 * Used by ProfileReviewStep to gate the "Continue" button.
 */

import { EducationSchema, type EducationType } from "@/schema/education"
import {
  ExperienceSchema,
  type ExperienceType,
} from "@/schema/experience"
import {
  CertificationSchema,
  type CertificationType,
} from "@/schema/certification"
import { TrainingSchema, type TrainingType } from "@/schema/training"
import type { ZodSchema } from "zod"

// ── Per-item validation result ───────────────────────────────────────────────

export type ItemValidation = {
  valid: boolean
  /** Human-readable list of missing/invalid fields */
  errors: string[]
}

// ── Generic validator ────────────────────────────────────────────────────────

function validateItems<T>(
  items: T[],
  schema: ZodSchema<T>,
): ItemValidation[] {
  return items.map((item) => {
    const result = schema.safeParse(item)
    if (result.success) {
      return { valid: true, errors: [] }
    }
    const errors = result.error.issues.map(
      (issue) => `${issue.path.join(".")}: ${issue.message}`,
    )
    return { valid: false, errors }
  })
}

// ── Domain-specific validators ───────────────────────────────────────────────

export function validateEducations(
  items: EducationType[],
): ItemValidation[] {
  return validateItems(items, EducationSchema)
}

export function validateExperiences(
  items: ExperienceType[],
): ItemValidation[] {
  return validateItems(items, ExperienceSchema)
}

export function validateCertifications(
  items: CertificationType[],
): ItemValidation[] {
  return validateItems(items, CertificationSchema)
}

export function validateTrainings(
  items: TrainingType[],
): ItemValidation[] {
  return validateItems(items, TrainingSchema)
}

// ── Aggregate check ──────────────────────────────────────────────────────────

export function isProfileReviewComplete(
  educations: EducationType[],
  experiences: ExperienceType[],
  certifications: CertificationType[],
  trainings: TrainingType[],
): boolean {
  const allValid = (results: ItemValidation[]) =>
    results.every((r) => r.valid)

  return (
    allValid(validateEducations(educations)) &&
    allValid(validateExperiences(experiences)) &&
    allValid(validateCertifications(certifications)) &&
    allValid(validateTrainings(trainings))
  )
}
