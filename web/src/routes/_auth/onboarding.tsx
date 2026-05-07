import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router"
import Header from "@/components/auth/Header"
import InputField from "@/components/global/InputField"
import SubmitButton from "@/components/global/SubmitButton"
import { Form, FormField } from "@/components/ui/form"
import { OnboardingSchema, type OnboardingType } from "@/schema/onboarding"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { useAuthStore } from "@/store/auth"
import type { User } from "@/types/user"
import apiClient from "@/lib/axios"
import axios from "axios"
import { User as UserIcon } from "lucide-react"

export const Route = createFileRoute("/_auth/onboarding")({
  staticData: { title: "Welcome Aboard" },
  beforeLoad: () => {
    const { accessToken, user } = useAuthStore.getState()
    if (!accessToken) {
      throw redirect({ to: "/sign-in" })
    }
    if (user?.is_onboarded) {
      throw redirect({
        to:
          user.system_role === "COLLABORATOR"
            ? "/collaborator/overview"
            : "/hr/overview",
      })
    }
  },
  component: Onboarding,
})

function Onboarding() {
  const form = useForm<OnboardingType>({
    mode: "onChange",
    resolver: zodResolver(OnboardingSchema),
    defaultValues: { first_name: "", last_name: "" },
  })

  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const onSubmit = async (values: OnboardingType) => {
    const toastId = toast.loading("Setting up your profile…")

    try {
      const { data: res } = await apiClient.patch<{ data: User }>(
        "/users/me/onboard",
        values,
      )

      const updatedUser = res.data
      setAuth({
        accessToken: useAuthStore.getState().accessToken!,
        user: updatedUser,
      })

      toast.success("Profile setup complete!", { id: toastId })

      setTimeout(() => {
        navigate({
          to:
            updatedUser.system_role === "COLLABORATOR"
              ? "/collaborator/overview"
              : "/hr/overview",
        })
      }, 500)
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.detail ?? "An error occurred.")
        : "An unexpected error occurred."
      toast.error(message, { id: toastId, duration: 6000 })
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="mx-auto flex w-full flex-col gap-5"
      >
        <Header
          title="Complete your profile"
          subtitle="Provide your identity details to continue."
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
                icon={<UserIcon className="h-5 w-5" />}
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
                icon={<UserIcon className="h-5 w-5" />}
                hasError={!!fieldState.error}
              />
            )}
          />
        </div>

        <SubmitButton
          text="Complete Setup"
          disabled={!form.formState.isValid || form.formState.isSubmitting}
          loading={form.formState.isSubmitting}
        />
      </form>
    </Form>
  )
}
