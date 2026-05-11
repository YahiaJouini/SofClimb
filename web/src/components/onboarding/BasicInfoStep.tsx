import { useState } from "react"
import { useNavigate, useRouter } from "@tanstack/react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { User, InfoCircle, TickCircle } from "iconsax-react"
import { toast } from "react-hot-toast"
import axios from "axios"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { OnboardingSchema, type OnboardingType } from "@/schema/onboarding"
import { useOnboardingStore } from "@/store/onboarding"
import { useAuthStore } from "@/store/auth"
import { OnboardingFooter } from "@/components/onboarding/OnboardingFooter"
import Header from "@/components/auth/Header"
import apiClient from "@/lib/axios"
import type { User as UserType } from "@/types/user"

export function BasicInfoStep() {
  const { basicInfo, setBasicInfo, setStep, setupMode, reset } =
    useOnboardingStore()
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)

  const isManual = setupMode === "manual"

  const form = useForm<OnboardingType>({
    mode: "onChange",
    resolver: zodResolver(OnboardingSchema),
    defaultValues: {
      first_name: basicInfo.first_name,
      last_name: basicInfo.last_name,
    },
  })

  const onSubmit = async (values: OnboardingType) => {
    setBasicInfo(values)

    if (isManual) {
      // Manual path: submit name → onboard → redirect to dashboard
      setSubmitting(true)
      const toastId = toast.loading("Setting up your profile…")

      try {
        const { data: res } = await apiClient.patch<{ data: UserType }>(
          "/users/me/onboard",
          {
            first_name: values.first_name,
            last_name: values.last_name,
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

        reset()
        await router.invalidate()
        navigate({ to: "/collaborator/overview" })
      } catch (err) {
        setSubmitting(false)
        const message = axios.isAxiosError(err)
          ? (err.response?.data?.detail ?? "An error occurred.")
          : "An unexpected error occurred."
        toast.error(message, { id: toastId, duration: 6000 })
      }
    } else {
      // CV path: advance to profile review
      setStep("profile-review")
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-1 flex-col gap-5"
      >
        <Header
          title={isManual ? "What's Your Name?" : "Confirm Your Name"}
          subtitle={
            isManual
              ? "Enter your first and last name to activate your account. You can add skills, experience, and more from your dashboard anytime."
              : "We pre-filled your name from your CV — verify it's correct before continuing to your extracted profile review."
          }
          align="left"
          icon={<User size={22} variant="Bold" color="currentColor" />}
        />

        <div className="flex gap-4">
          <FormField
            control={form.control}
            name="first_name"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                label="First Name"
                placeholder="John"
                type="text"
                icon={<User size={20} color="currentColor" />}
                hasError={!!fieldState.error}
              />
            )}
          />
          <FormField
            control={form.control}
            name="last_name"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                label="Last Name"
                placeholder="Doe"
                type="text"
                icon={<User size={20} color="currentColor" />}
                hasError={!!fieldState.error}
              />
            )}
          />
        </div>

        {/* Contextual callout */}
        <div className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 ${
          isManual
            ? "border-green-200 bg-green-50/50 dark:border-green-900/30 dark:bg-green-950/10"
            : "border-border bg-muted/30"
        }`}>
          {isManual
            ? <TickCircle size={16} variant="Bold" color="currentColor" className="mt-0.5 shrink-0 text-green-600 dark:text-green-400" />
            : <InfoCircle size={16} color="currentColor" className="text-muted-foreground mt-0.5 shrink-0" />
          }
          <p className="text-sm leading-relaxed text-muted-foreground">
            {isManual
              ? <><strong className="text-foreground">One step and you're in.</strong> Your profile will be created with your name. You can add skills, experience, certifications and more later from your dashboard.</>            
              : <><strong className="text-foreground">Next:</strong> You'll review the education, experience, certifications, and skills we extracted from your CV — and edit anything that needs correcting.</>
            }
          </p>
        </div>

        <OnboardingFooter
          canContinue={form.formState.isValid}
          onNext={form.handleSubmit(onSubmit)}
          nextLabel={isManual ? "Complete Setup" : "Continue"}
          disabled={submitting}
          loading={submitting}
        />
      </form>
    </Form>
  )
}
