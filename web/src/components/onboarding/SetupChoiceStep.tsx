import { useNavigate } from "@tanstack/react-router"
import { DocumentText1, Edit } from "iconsax-react"
import { toast } from "react-hot-toast"
import axios from "axios"

import { useOnboardingStore } from "@/store/onboarding"
import { useAuthStore } from "@/store/auth"
import { OnboardingFooter } from "@/components/onboarding/OnboardingFooter"
import Header from "@/components/auth/Header"
import apiClient from "@/lib/axios"
import type { User } from "@/types/user"

export function SetupChoiceStep() {
  const { setSetupMode, setStep, basicInfo } = useOnboardingStore()
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const handleCvPath = () => {
    setSetupMode("cv")
    setStep("cv-upload")
  }

  const handleManualPath = async () => {
    setSetupMode("manual")
    const toastId = toast.loading("Setting up your profile…")

    try {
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

      toast.success("Profile created! You can complete it anytime.", {
        id: toastId,
      })

      navigate({ to: "/collaborator/overview" })
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.detail ?? "An error occurred.")
        : "An unexpected error occurred."
      toast.error(message, { id: toastId, duration: 6000 })
    }
  }

  return (
    <div className="mx-auto flex w-full flex-col gap-6">
      <Header
        title="How would you like to set up?"
        subtitle="Choose how to populate your professional profile."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* CV Path */}
        <button
          type="button"
          onClick={handleCvPath}
          className="group relative flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition-all duration-200 hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary border-primary/30"
        >
          <div className="bg-primary/10 text-primary flex size-12 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-110">
            <DocumentText1 size={24} variant="Bulk" />
          </div>
          <div>
            <p className="text-sm font-semibold">Setup with CV</p>
            <p className="text-muted-foreground mt-1 text-xs">
              Upload your CV and we&apos;ll extract your profile automatically
            </p>
          </div>
          <span className="bg-primary/10 text-primary absolute top-2 right-2 rounded-full px-2 py-0.5 text-[10px] font-semibold">
            Recommended
          </span>
        </button>

        {/* Manual Path */}
        <button
          type="button"
          onClick={handleManualPath}
          className="group flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition-all duration-200 hover:border-muted-foreground/50 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary border-muted-foreground/20"
        >
          <div className="bg-muted text-muted-foreground flex size-12 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-110">
            <Edit size={24} variant="Bulk" />
          </div>
          <div>
            <p className="text-sm font-semibold">Setup Manually</p>
            <p className="text-muted-foreground mt-1 text-xs">
              Skip the CV — fill in your details later from your Profile
            </p>
          </div>
        </button>
      </div>

      <OnboardingFooter
        canContinue={false}
        onNext={() => {}}
        nextLabel="Choose above"
      />
    </div>
  )
}
