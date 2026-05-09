/**
 * Shared navigation footer for the onboarding wizard.
 *
 * Encapsulates Back / Next / "Discard & Continue Manually" controls
 * and the full discard confirmation flow (dialog, API call, auth update,
 * store reset, navigation). Steps only need to declare their constraints.
 *
 * This eliminates duplicated discard logic across every step component.
 */

import { useState } from "react"
import { useNavigate, useRouter } from "@tanstack/react-router"
import { ArrowLeft2, ArrowRight2 } from "iconsax-react"

import {
  useOnboardingStore,
  ONBOARDING_STEPS,
  type OnboardingStep,
} from "@/store/onboarding"
import { useAuthStore } from "@/store/auth"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import apiClient from "@/lib/axios"
import type { User } from "@/types/user"

// Steps that show the "Discard & Continue Manually" escape hatch
const DISCARD_STEPS: ReadonlySet<OnboardingStep> = new Set([
  "cv-upload",
  "profile-review",
  "skill-mapping",
])

// Steps that hide the Back button
const NO_BACK_STEPS: ReadonlySet<OnboardingStep> = new Set(["setup-choice"])

type OnboardingFooterProps = {
  /** Whether the "Next" button is enabled. */
  canContinue: boolean

  /** Handler for the Next/Submit action. */
  onNext: () => void

  /** Custom label for the Next button. Defaults to "Next". */
  nextLabel?: string

  /**
   * Runs before navigating back (e.g. aborting an in-flight request).
   * If not provided, default back navigation still executes.
   */
  onBeforeBack?: () => void

  /** Disables the entire footer (e.g. during submission). */
  disabled?: boolean
}

export function OnboardingFooter({
  canContinue,
  onNext,
  nextLabel = "Next",
  onBeforeBack,
  disabled = false,
}: OnboardingFooterProps) {
  const step = useOnboardingStore((s) => s.step)
  const setStep = useOnboardingStore((s) => s.setStep)
  const basicInfo = useOnboardingStore((s) => s.basicInfo)
  const resetCvData = useOnboardingStore((s) => s.resetCvData)
  const reset = useOnboardingStore((s) => s.reset)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()
  const router = useRouter()
  const [discardOpen, setDiscardOpen] = useState(false)

  const showBack = !NO_BACK_STEPS.has(step)
  const showDiscard = DISCARD_STEPS.has(step)

  // ── Compute previous step from the ordered array ─────────────────────────
  const handleBack = () => {
    onBeforeBack?.()
    const idx = ONBOARDING_STEPS.indexOf(step)
    if (idx > 0) {
      setStep(ONBOARDING_STEPS[idx - 1])
    }
  }

  // ── Discard flow (fully encapsulated) ────────────────────────────────────
  const handleDiscard = async () => {
    resetCvData()

    const { data: res } = await apiClient.patch<{ data: User }>(
      "/users/me/onboard",
      {
        first_name: basicInfo.first_name,
        last_name: basicInfo.last_name,
      },
    )

    const updatedUser = res.data
    setAuth({
      accessToken: useAuthStore.getState().accessToken!,
      user: updatedUser,
    })

    reset()
    await router.invalidate()
    navigate({ to: "/collaborator/overview" })
  }

  return (
    <>
      <div className="flex items-center justify-between border-t pt-4">
        {/* Back */}
        {showBack ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            disabled={disabled}
            className="gap-1"
          >
            <ArrowLeft2 size={16} color="currentColor" />
            Back
          </Button>
        ) : (
          <div />
        )}

        {/* Right cluster */}
        <div className="flex gap-2">
          {showDiscard && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDiscardOpen(true)}
              disabled={disabled}
              className="text-xs"
            >
              Discard & Continue Manually
            </Button>
          )}
          <Button
            size="sm"
            onClick={onNext}
            disabled={!canContinue || disabled}
            className="gap-1"
          >
            {nextLabel}
            {nextLabel !== "Complete Setup" && <ArrowRight2 size={16} color="currentColor" />}
          </Button>
        </div>
      </div>

      {/* Discard confirmation dialog */}
      {showDiscard && (
        <ConfirmDialog
          open={discardOpen}
          onOpenChange={setDiscardOpen}
          onConfirm={handleDiscard}
          resourceName="CV data"
          title="Discard extracted data?"
          description="All extracted data will be discarded. Your profile will be created with just your name — you can fill in details later from your dashboard."
          confirmText="Discard & Continue"
          cancelText="Keep Editing"
          successMessage="Profile created! You can complete it anytime."
          errorMessage="Failed to create profile. Please try again."
        />
      )}
    </>
  )
}
