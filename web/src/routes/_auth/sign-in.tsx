import { useState } from "react"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { Mail, KeyRound } from "lucide-react"
import Header from "@/components/auth/Header"
import InputField from "@/components/global/InputField"
import SubmitButton from "@/components/global/SubmitButton"
import { Form, FormField } from "@/components/ui/form"
import { RequestOtpSchema, type RequestOtpType, VerifyOtpSchema, type VerifyOtpType } from "@/schema/otp"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { useAuthStore } from "@/store/auth"
import type { AuthResponse } from "@/types/auth"
import { authClient } from "@/lib/axios"
import axios from "axios"

export const Route = createFileRoute("/_auth/sign-in")({
  component: SignIn,
})

function SignIn() {
  const [step, setStep] = useState<"request" | "verify">("request")
  const [emailValue, setEmailValue] = useState("")

  const requestForm = useForm<RequestOtpType>({
    mode: "onChange",
    resolver: zodResolver(RequestOtpSchema),
    defaultValues: { email: "" },
  })

  const verifyForm = useForm<VerifyOtpType>({
    mode: "onChange",
    resolver: zodResolver(VerifyOtpSchema),
    defaultValues: { email: "", code: "" },
  })

  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const onRequestSubmit = async (values: RequestOtpType) => {
    const toastId = toast.loading("Sending Verification Code…")
    try {
      await authClient.post("/auth/otp/request", values)
      setEmailValue(values.email)
      verifyForm.setValue("email", values.email)
      setStep("verify")
      toast.success("Code sent! Check your inbox.", { id: toastId })
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.detail ?? "An error occurred.")
        : "An unexpected error occurred."
      toast.error(message, { id: toastId, duration: 6000 })
    }
  }

  const onVerifySubmit = async (values: VerifyOtpType) => {
    const toastId = toast.loading("Verifying Code…")
    try {
      const { data: res } = await authClient.post<AuthResponse>("/auth/otp/verify", values)
      setAuth({ accessToken: res.data.access_token, user: res.data.user })
      toast.success("Signed in successfully!", { id: toastId })
      
      setTimeout(() => {
        if (!res.data.user.is_onboarded) {
          navigate({ to: "/onboarding" as any }) // route will be added soon
        } else {
          navigate({
            to: res.data.user.system_role === "COLLABORATOR" ? "/collaborator/overview" : "/hr/overview",
          })
        }
      }, 500)
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.detail ?? "Invalid code.")
        : "An unexpected error occurred."
      toast.error(message, { id: toastId, duration: 6000 })
    }
  }

  return (
    <div className="mx-auto flex w-full flex-col gap-5">
      {step === "request" ? (
        <Form {...requestForm}>
          <form onSubmit={requestForm.handleSubmit(onRequestSubmit)} className="flex w-full flex-col gap-5">
            <Header
              title="Welcome to Sofclimb"
              subtitle="Enter your corporate email to get a verification code."
            />
            <FormField
              control={requestForm.control}
              name="email"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  label="Email"
                  placeholder="you@sofrecom.com"
                  type="email"
                  icon={<Mail className="h-5 w-5" />}
                  hasError={!!fieldState.error}
                />
              )}
            />
            <SubmitButton
              text="Send Code"
              disabled={!requestForm.formState.isValid || requestForm.formState.isSubmitting}
              loading={requestForm.formState.isSubmitting}
            />
          </form>
        </Form>
      ) : (
        <Form {...verifyForm}>
          <form onSubmit={verifyForm.handleSubmit(onVerifySubmit)} className="flex w-full flex-col gap-5">
            <Header
              title="Verify your identity"
              subtitle={`We've sent a 6-digit code to ${emailValue}`}
            />
            <FormField
              control={verifyForm.control}
              name="code"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  label="Verification Code"
                  placeholder="123456"
                  type="text"
                  icon={<KeyRound className="h-5 w-5" />}
                  hasError={!!fieldState.error}
                />
              )}
            />
            <SubmitButton
              text="Verify & Sign In"
              disabled={!verifyForm.formState.isValid || verifyForm.formState.isSubmitting}
              loading={verifyForm.formState.isSubmitting}
            />
            <div className="text-center text-sm mt-3">
              <button
                type="button"
                onClick={() => setStep("request")}
                className="text-theme font-medium hover:underline cursor-pointer"
              >
                Use a different email
              </button>
            </div>
          </form>
        </Form>
      )}
    </div>
  )
}
