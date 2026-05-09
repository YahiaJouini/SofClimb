import { useState } from "react"
import { useNavigate, useRouter } from "@tanstack/react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { User } from "iconsax-react"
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
        className="mx-auto flex w-full flex-col gap-5"
      >
        <Header
          title={isManual ? "What's Your Name?" : "Confirm Your Name"}
          subtitle={
            isManual
              ? "Enter your first and last name to set up your profile."
              : "We extracted this from your CV. Correct anything that's wrong."
          }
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

        <OnboardingFooter
          canContinue={form.formState.isValid}
          onNext={form.handleSubmit(onSubmit)}
          nextLabel={isManual ? "Complete Setup" : "Continue"}
          disabled={submitting}
        />
      </form>
    </Form>
  )
}
