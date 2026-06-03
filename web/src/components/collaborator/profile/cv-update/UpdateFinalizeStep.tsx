import { useState } from "react"
import { Send2, Information, Save2 } from "iconsax-react"
import { toast } from "react-hot-toast"
import { useQueryClient } from "@tanstack/react-query"
import axios from "axios"

import { useCvProfileUpdateStore } from "@/store/cvProfileUpdate"
import { Button } from "@/components/ui/button"
import Header from "@/components/auth/Header"

import {
  updateCollaboratorProfile,
  updateContactInfo,
  collaboratorKeys,
} from "@/api/collaborator/profile"
import { updateUser } from "@/api/user"
import { createEducation, educationKeys } from "@/api/collaborator/education"
import {
  createExperience,
  experiencesKeys,
} from "@/api/collaborator/experience"
import {
  createCertification,
  certificationKeys,
} from "@/api/collaborator/certification"
import { createTraining, trainingKeys } from "@/api/collaborator/training"
import { addSkills, collaboratorSkillKeys } from "@/api/collaborator/skill"
import {
  createSkillRequest,
  collaboratorSkillRequestKeys,
} from "@/api/collaborator/skill-request"

export function UpdateFinalizeStep() {
  const store = useCvProfileUpdateStore()
  const [submitting, setSubmitting] = useState(false)
  const queryClient = useQueryClient()

  const newSkills = store.mappedSkills.filter((s) => !s.alreadyOwned)

  const handleSubmit = async () => {
    setSubmitting(true)
    const toastId = toast.loading("Saving your profile updates…")

    try {
      const promises: Promise<unknown>[] = []

      // 1. Update basic profile info & CV URL
      const profileUpdates: Record<string, string> = {}
      if (store.cvUrl) profileUpdates.cv_url = store.cvUrl
      if (store.selectedSections["basic-info"]) {
        if (store.extractedInfo.bio)
          profileUpdates.bio = store.extractedInfo.bio
      }

      if (Object.keys(profileUpdates).length > 0) {
        promises.push(updateCollaboratorProfile(profileUpdates))
      }

      // 1a. Update user name (separate endpoint)
      if (store.selectedSections["basic-info"]) {
        const nameUpdates: Record<string, string> = {}
        if (store.extractedInfo.first_name)
          nameUpdates.first_name = store.extractedInfo.first_name
        if (store.extractedInfo.last_name)
          nameUpdates.last_name = store.extractedInfo.last_name

        if (Object.keys(nameUpdates).length > 0) {
          promises.push(updateUser(nameUpdates))
        }
      }

      // 1b. Update contact info (separate endpoint)
      if (store.selectedSections["basic-info"]) {
        const contactUpdates: Record<string, string> = {}
        if (store.extractedInfo.phone)
          contactUpdates.phone_number = store.extractedInfo.phone
        if (store.extractedInfo.linkedin_url)
          contactUpdates.linkedin_url = store.extractedInfo.linkedin_url
        if (store.extractedInfo.github_url)
          contactUpdates.github_url = store.extractedInfo.github_url

        if (Object.keys(contactUpdates).length > 0) {
          promises.push(updateContactInfo(contactUpdates))
        }
      }

      // 2. Educations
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

      // 3. Experiences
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

      // 4. Certifications
      for (const cert of store.certifications) {
        promises.push(
          createCertification({
            title: cert.title,
            issuer: cert.issuer,
            issue_date: cert.issue_date,
            expiration_date: cert.expiration_date || null,
          }),
        )
      }

      // 5. Trainings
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

      // 6. Mapped skills (new only)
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

      // Execute all core profile operations (must all succeed)
      await Promise.all(promises)

      // 7. Skill requests (best-effort — 409/400 are expected when the skill
      // already exists in the registry or a pending request is already filed)
      const skillsToRequest = store.unmappedSkills.filter(
        (u) => u.action === "request",
      )
      let skillRequestFailures = 0
      if (skillsToRequest.length > 0) {
        const results = await Promise.allSettled(
          skillsToRequest.map((skill) => createSkillRequest(skill.name)),
        )
        skillRequestFailures = results.filter(
          (r) =>
            r.status === "rejected" &&
            !(
              axios.isAxiosError(r.reason) &&
              (r.reason.response?.status === 409 ||
                r.reason.response?.status === 400)
            ),
        ).length
      }

      // Invalidate only the query keys for sections that were actually updated
      const sel = store.selectedSections
      if (sel["basic-info"] || store.cvUrl) {
        queryClient.invalidateQueries({
          queryKey: collaboratorKeys.detail("me"),
        })
      }
      if (sel.education && store.educations.length > 0) {
        queryClient.invalidateQueries({ queryKey: educationKeys.all })
      }
      if (sel.experience && store.experiences.length > 0) {
        queryClient.invalidateQueries({ queryKey: experiencesKeys.all })
      }
      if (sel.certifications && store.certifications.length > 0) {
        queryClient.invalidateQueries({ queryKey: certificationKeys.all })
      }
      if (sel.trainings && store.trainings.length > 0) {
        queryClient.invalidateQueries({ queryKey: trainingKeys.all })
      }
      if (sel.skills && (newSkills.length > 0 || skillsToRequest.length > 0)) {
        queryClient.invalidateQueries({ queryKey: collaboratorSkillKeys.all })
        if (skillsToRequest.length > 0) {
          queryClient.invalidateQueries({
            queryKey: collaboratorSkillRequestKeys.all,
          })
        }
      }

      if (skillRequestFailures > 0) {
        toast.success(
          `Profile updated. ${skillRequestFailures} skill request(s) could not be submitted.`,
          { id: toastId, duration: 5000 },
        )
      } else {
        toast.success("Profile updated successfully!", { id: toastId })
      }

      // Close modal & clear store
      store.setIsOpen(false)
      setTimeout(() => store.reset(), 300)
    } catch (err: any) {
      const msg =
        err.response?.data?.detail ||
        "Failed to update some fields. Please check your profile."
      toast.error(msg, { id: toastId, duration: 6000 })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <Header
        title="Final Review"
        subtitle="You're about to apply these extracted entries to your profile."
        align="left"
        icon={<Save2 size={22} variant="Bold" color="currentColor" />}
      />

      <div className="space-y-4">
        {/* Summary counts */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Educations" count={store.educations.length} />
          <StatCard label="Experiences" count={store.experiences.length} />
          <StatCard
            label="Certifications"
            count={store.certifications.length}
          />
          <StatCard label="New Skills" count={newSkills.length} />
        </div>

        {store.unmappedSkills.filter((u) => u.action === "request").length >
          0 && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200/50 bg-amber-50/50 px-4 py-3.5 text-amber-800 dark:border-amber-900/30 dark:bg-amber-950/10 dark:text-amber-300">
            <Information
              size={16}
              color="currentColor"
              className="mt-0.5 shrink-0"
            />
            <p className="text-sm leading-relaxed">
              You are requesting Talent Manager to review{" "}
              <strong>
                {
                  store.unmappedSkills.filter((u) => u.action === "request")
                    .length
                }{" "}
                unrecognised skills
              </strong>
              . You'll be notified if they are approved.
            </p>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 border-t pt-4">
        <Button
          type="button"
          variant="ghost"
          onClick={() => store.goBack()}
          disabled={submitting}
        >
          Back
        </Button>
        <Button onClick={handleSubmit} disabled={submitting} className="gap-2">
          <Send2 size={16} color="currentColor" />
          {submitting ? "Saving..." : "Apply Updates"}
        </Button>
      </div>
    </div>
  )
}

function StatCard({ label, count }: { label: string; count: number }) {
  return (
    <div className="bg-muted/30 flex flex-col items-center justify-center rounded-xl border p-4 text-center">
      <span className="text-primary text-2xl font-bold">{count}</span>
      <span className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
        {label}
      </span>
    </div>
  )
}
