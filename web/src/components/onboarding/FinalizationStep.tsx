import { useState } from "react"
import { useNavigate, useRouter } from "@tanstack/react-router"
import {
  Teacher,
  Briefcase,
  Award,
  Book,
  Flash,
  Send2,
  TickCircle,
  Magicpen,
} from "iconsax-react"
import { toast } from "react-hot-toast"
import axios from "axios"
import { useQueryClient } from "@tanstack/react-query"

import { useOnboardingStore } from "@/store/onboarding"
import { useAuthStore } from "@/store/auth"
import { OnboardingFooter } from "@/components/onboarding/OnboardingFooter"
import Header from "@/components/auth/Header"
import apiClient from "@/lib/axios"
import type { User } from "@/types/user"

// Update-mode API imports
import { createEducation } from "@/api/collaborator/education"
import { createExperience } from "@/api/collaborator/experience"
import { createCertification } from "@/api/collaborator/certification"
import { createTraining } from "@/api/collaborator/training"
import { addSkills } from "@/api/collaborator/skill"
import { updateCollaboratorProfile } from "@/api/collaborator/profile"

export function FinalizationStep() {
  const store = useOnboardingStore()
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [submitting, setSubmitting] = useState(false)

  const isUpdateMode = store.mode === "update"

  // ── Onboarding submission (original flow) ──────────────────────────────────
  const handleOnboardSubmit = async () => {
    const payload = {
      first_name: store.basicInfo.first_name,
      last_name: store.basicInfo.last_name,
      cv_url: store.cvUrl,
      educations: store.educations.map((e) => ({
        degree: e.degree,
        institution: e.institution,
        start_date: e.start_date,
        end_date: e.end_date || null,
        is_current: e.is_current,
        description: e.description || null,
      })),
      experiences: store.experiences.map((e) => ({
        role: e.role,
        company: e.company,
        start_date: e.start_date,
        end_date: e.end_date || null,
        is_current: e.is_current,
        description: e.description || null,
        company_address: e.company_address || null,
        company_website: e.company_website || null,
      })),
      certifications: store.certifications.map((c) => ({
        title: c.title,
        issuer: c.issuer,
        issue_date: c.issue_date,
        expiration_date: c.expiration_date || null,
      })),
      trainings: store.trainings.map((t) => ({
        title: t.title,
        location: t.location || null,
        start_date: t.start_date,
        end_date: t.end_date || null,
        description: t.description || null,
      })),
      skills: store.mappedSkills.map((s) => ({
        skill_id: s.skill_id,
        proficiency_level: s.proficiency_level,
        origin: "CV_EXTRACTION",
      })),
      skill_requests: store.unmappedSkills
        .filter((u) => u.action === "request")
        .map((u) => ({ skill_name: u.name })),
    }

    const { data: res } = await apiClient.patch<{ data: User }>(
      "/users/me/onboard",
      payload,
    )

    const updatedUser = res.data
    setAuth({
      accessToken: useAuthStore.getState().accessToken!,
      user: updatedUser,
    })

    store.reset()
    await router.invalidate()
    navigate({ to: "/collaborator/overview" })
  }

  // ── Update-mode submission (profile page flow) ─────────────────────────────
  const handleUpdateSubmit = async () => {
    const promises: Promise<unknown>[] = []

    // Persist CV URL on profile
    if (store.cvUrl) {
      promises.push(updateCollaboratorProfile({ cv_url: store.cvUrl }))
    }

    // Create education entries
    for (const edu of store.educations) {
      promises.push(
        createEducation({
          degree: edu.degree,
          institution: edu.institution,
          start_date: edu.start_date,
          end_date: edu.end_date || undefined,
          is_current: edu.is_current,
          description: edu.description || undefined,
        }),
      )
    }

    // Create experience entries
    for (const exp of store.experiences) {
      promises.push(
        createExperience({
          role: exp.role,
          company: exp.company,
          start_date: exp.start_date,
          end_date: exp.end_date || undefined,
          is_current: exp.is_current,
          description: exp.description || undefined,
          company_address: exp.company_address || undefined,
          company_website: exp.company_website || undefined,
        }),
      )
    }

    // Create certification entries
    for (const cert of store.certifications) {
      promises.push(
        createCertification({
          title: cert.title,
          issuer: cert.issuer,
          issue_date: cert.issue_date,
          expiration_date: cert.expiration_date || undefined,
        }),
      )
    }

    // Create training entries
    for (const trn of store.trainings) {
      promises.push(
        createTraining({
          title: trn.title,
          location: trn.location || undefined,
          start_date: trn.start_date,
          end_date: trn.end_date || undefined,
          description: trn.description || undefined,
        }),
      )
    }

    // Add new skills with CV_EXTRACTION origin (only non-owned ones)
    const newSkills = store.mappedSkills.filter((s) => !s.alreadyOwned)
    if (newSkills.length > 0) {
      promises.push(
        addSkills({
          skills: newSkills.map((s) => ({
            skill_id: s.skill_id,
            proficiency_level: s.proficiency_level,
            origin: "CV_EXTRACTION",
          })),
        }),
      )
    }

    await Promise.all(promises)

    // Invalidate relevant queries
    queryClient.invalidateQueries({ queryKey: ["collaborator"] })
    queryClient.invalidateQueries({ queryKey: ["collaborator-skills"] })
    queryClient.invalidateQueries({ queryKey: ["education"] })
    queryClient.invalidateQueries({ queryKey: ["experiences"] })
    queryClient.invalidateQueries({ queryKey: ["certifications"] })
    queryClient.invalidateQueries({ queryKey: ["trainings"] })

    store.reset()
  }

  // ── Unified handler ────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setSubmitting(true)
    const toastId = toast.loading(
      isUpdateMode ? "Updating your profile…" : "Setting up your profile…",
    )

    try {
      if (isUpdateMode) {
        await handleUpdateSubmit()
        toast.success("Profile updated successfully!", { id: toastId })
      } else {
        await handleOnboardSubmit()
        toast.success("Profile setup complete!", { id: toastId })
      }
    } catch (err) {
      setSubmitting(false)
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.detail ?? "An error occurred.")
        : "An unexpected error occurred."
      toast.error(message, { id: toastId, duration: 6000 })
    }
  }

  const stats = [
    { icon: Teacher, label: "Education", count: store.educations.length },
    { icon: Briefcase, label: "Experiences", count: store.experiences.length },
    {
      icon: Award,
      label: "Certifications",
      count: store.certifications.length,
    },
    { icon: Book, label: "Trainings", count: store.trainings.length },
    { icon: Flash, label: "Skills", count: store.mappedSkills.length },
    {
      icon: Send2,
      label: "Skill Requests",
      count: store.unmappedSkills.filter((u) => u.action === "request").length,
    },
  ]

  return (
    <div className="flex flex-1 flex-col gap-6">
      <Header
        title={isUpdateMode ? "Confirm CV Update" : "You're Almost Done!"}
        subtitle={
          isUpdateMode
            ? "Review the extracted data below. New entries will be added to your existing profile — nothing will be overwritten."
            : "Review your profile summary below — once you confirm, everything is saved and you'll be taken to your dashboard."
        }
        align="left"
        icon={<Magicpen size={22} variant="Bold" color="currentColor" />}
      />

      {/* Summary grid */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map(({ icon: Icon, label, count }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-xl border bg-muted/20 px-4 py-4"
          >
            <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
              <Icon size={20} variant="Bold" color="currentColor" />
            </div>
            <div>
              <p className="text-2xl font-bold leading-none">{count}</p>
              <p className="text-muted-foreground mt-1 text-xs font-medium">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Success preview */}
      <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50/60 px-4 py-4 dark:border-green-900/50 dark:bg-green-950/10">
        <TickCircle
          size={18}
          variant="Bold" color="currentColor"
          className="mt-0.5 shrink-0 text-green-600 dark:text-green-400"
        />
        <div className="text-sm leading-relaxed text-green-800 dark:text-green-300">
          <p className="font-semibold">
            {isUpdateMode
              ? "Ready to update your profile!"
              : `Hi ${store.basicInfo.first_name}, everything looks great!`}
          </p>
          <p className="mt-1.5 text-xs text-green-700 dark:text-green-400">
            {isUpdateMode
              ? "New education, experience, certification, training, and skill entries will be appended to your existing profile. Existing data remains unchanged."
              : "All your profile data will be saved in a single operation. Once submitted, you'll be redirected to your personal dashboard where you can view project matches, track skill gaps, and manage your career trajectory."}
          </p>
        </div>
      </div>

      <OnboardingFooter
        canContinue={!submitting}
        onNext={handleSubmit}
        nextLabel={isUpdateMode ? "Apply Changes" : "Complete Setup"}
        disabled={submitting}
        loading={submitting}
      />
    </div>
  )
}
