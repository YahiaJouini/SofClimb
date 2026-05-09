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
} from "iconsax-react"
import { toast } from "react-hot-toast"
import axios from "axios"

import { useOnboardingStore } from "@/store/onboarding"
import { useAuthStore } from "@/store/auth"
import { OnboardingFooter } from "@/components/onboarding/OnboardingFooter"
import Header from "@/components/auth/Header"
import apiClient from "@/lib/axios"
import type { User } from "@/types/user"

export function FinalizationStep() {
  const store = useOnboardingStore()
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    setSubmitting(true)
    const toastId = toast.loading("Setting up your profile…")

    try {
      const payload = {
        first_name: store.basicInfo.first_name,
        last_name: store.basicInfo.last_name,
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
      toast.success("Profile setup complete!", { id: toastId })

      await router.invalidate()
      navigate({ to: "/collaborator/overview" })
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
    <div className="mx-auto flex w-full flex-col gap-6">
      <Header
        title="You're All Set!"
        subtitle="Review your profile summary, then confirm to complete onboarding."
      />

      {/* Summary grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map(({ icon: Icon, label, count }) => (
          <div
            key={label}
            className="flex items-center gap-2.5 rounded-lg border px-3 py-2.5"
          >
            <Icon size={16} variant="Bold" className="text-primary shrink-0" color="currentColor" />
            <div>
              <p className="text-lg font-bold leading-none">{count}</p>
              <p className="text-muted-foreground text-[10px]">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Success preview */}
      <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50/50 p-3 dark:border-green-900/50 dark:bg-green-950/10">
        <TickCircle
          size={16}
          variant="Bold"
          className="mt-0.5 shrink-0 text-green-600 dark:text-green-400"
          color="currentColor"
        />
        <div className="text-xs leading-relaxed text-green-800 dark:text-green-300">
          <p className="font-medium">
            Hi {store.basicInfo.first_name}, everything looks good!
          </p>
          <p className="mt-1">
            All data will be saved in one go. You can always update your profile
            later from your dashboard.
          </p>
        </div>
      </div>

      <OnboardingFooter
        canContinue={!submitting}
        onNext={handleSubmit}
        nextLabel="Complete Setup"
        disabled={submitting}
      />
    </div>
  )
}
