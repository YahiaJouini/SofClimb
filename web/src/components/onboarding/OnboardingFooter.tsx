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
  getVisibleSteps,
  type OnboardingStep,
} from "@/store/onboarding"
import { useAuthStore } from "@/store/auth"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { cn } from "@/lib/utils"
import Loader from "@/components/svg/Loader"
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

  /** Custom label for the Next button. Defaults to "Save and continue". */
  nextLabel?: string

  /**
   * Runs before navigating back (e.g. aborting an in-flight request).
   * If not provided, default back navigation still executes.
   */
  onBeforeBack?: () => void

  /** Disables the entire footer (e.g. during submission). */
  disabled?: boolean

  /** Shows a loading spinner on the Next button. */
  loading?: boolean
}

export function OnboardingFooter({
  canContinue,
  onNext,
  nextLabel = "Save and continue",
  onBeforeBack,
  disabled = false,
  loading = false,
}: OnboardingFooterProps) {
  const step = useOnboardingStore((s) => s.step)
  const setupMode = useOnboardingStore((s) => s.setupMode)
  const mode = useOnboardingStore((s) => s.mode)
  const setStep = useOnboardingStore((s) => s.setStep)
  const basicInfo = useOnboardingStore((s) => s.basicInfo)
  const resetCvData = useOnboardingStore((s) => s.resetCvData)
  const reset = useOnboardingStore((s) => s.reset)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()
  const router = useRouter()
  const [discardOpen, setDiscardOpen] = useState(false)

  const showBack = !NO_BACK_STEPS.has(step)
  const showDiscard = mode === "onboarding" && DISCARD_STEPS.has(step)

  // ── Compute previous step from the visible (mode-aware) array ────────────
  const handleBack = () => {
    onBeforeBack?.()
    const visible = getVisibleSteps(setupMode, mode)
    const idx = visible.indexOf(step)
    if (idx > 0) {
      setStep(visible[idx - 1])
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
      <div className="mt-auto flex items-center justify-between pt-8">
        {/* Back */}
        {showBack ? (
          <Button
            type="button"
            variant="ghost"
            onClick={handleBack}
            disabled={disabled || loading}
            className="text-muted-foreground hover:text-foreground gap-2 px-0 hover:bg-transparent"
          >
            <ArrowLeft2 size={16} color="currentColor" />
            Back
          </Button>
        ) : (
          <div />
        )}

        {/* Right cluster */}
        <div className="flex items-center gap-3">
          {showDiscard && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setDiscardOpen(true)}
              disabled={disabled || loading}
              className="text-sm text-muted-foreground"
            >
              Discard & Continue Manually
            </Button>
          )}
          <Button
            type="button"
            onClick={onNext}
            disabled={!canContinue || disabled || loading}
            className="relative gap-2 px-6"
          >
            <div
              className={cn(
                "flex items-center gap-2 transition-opacity",
                loading && "invisible",
              )}
            >
              <span>{nextLabel}</span>
              {nextLabel !== "Complete Setup" && <ArrowRight2 size={16} color="currentColor" />}
            </div>
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader className="h-4 w-4" />
              </div>
            )}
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

