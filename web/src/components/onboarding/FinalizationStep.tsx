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
        phone: store.basicInfo.phone || null,
        bio: store.basicInfo.bio || null,
        linkedin_url: store.basicInfo.linkedin_url || null,
        github_url: store.basicInfo.github_url || null,
        cv_url: store.cvUrl || null,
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
    <div className="flex flex-1 flex-col gap-6">
      <Header
        title="You're Almost Done!"
        subtitle="Review your profile summary below — once you confirm, everything is saved and you'll be taken to your dashboard."
        align="left"
        icon={<Magicpen size={22} variant="Bold" color="currentColor" />}
      />

      {/* Summary grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map(({ icon: Icon, label, count }) => (
          <div
            key={label}
            className="bg-muted/20 flex items-center gap-3 rounded-xl border px-4 py-4"
          >
            <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
              <Icon size={20} variant="Bold" color="currentColor" />
            </div>
            <div>
              <p className="text-2xl leading-none font-bold">{count}</p>
              <p className="text-muted-foreground mt-1 text-xs font-medium">
                {label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Success preview */}
      <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50/60 px-4 py-4 dark:border-green-900/50 dark:bg-green-950/10">
        <TickCircle
          size={18}
          variant="Bold"
          color="currentColor"
          className="mt-0.5 shrink-0 text-green-600 dark:text-green-400"
        />
        <div className="text-sm leading-relaxed text-green-800 dark:text-green-300">
          <p className="font-semibold">
            Hi {store.basicInfo.first_name}, everything looks great!
          </p>
          <p className="mt-1.5 text-xs text-green-700 dark:text-green-400">
            All your profile data will be saved in a single operation. Once
            submitted, you'll be redirected to your personal dashboard where you
            can view project matches, track skill gaps, and manage your career
            trajectory.
          </p>
        </div>
      </div>

      <OnboardingFooter
        canContinue={!submitting}
        onNext={handleSubmit}
        nextLabel="Complete Setup"
        disabled={submitting}
        loading={submitting}
      />
    </div>
  )
}
