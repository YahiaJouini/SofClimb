import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { Sms, Lock1, ShieldTick } from "iconsax-react"
import Header from "@/components/auth/Header"
import InputField from "@/components/global/InputField"
import SubmitButton from "@/components/global/SubmitButton"
import { Form, FormField } from "@/components/ui/form"
import { RequestOtpSchema, type RequestOtpType } from "@/schema/otp"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "react-hot-toast"
import { requestOtp } from "@/api/auth"
import axios from "axios"
import Verification from "@/components/auth/Verification"

export const Route = createFileRoute("/_auth/sign-in")({
  staticData: { title: "Sign In" },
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

  const onRequestSubmit = async (values: RequestOtpType) => {
    const toastId = toast.loading("Sending Verification Code…")
    try {
      await requestOtp(values.email)
      setEmailValue(values.email)
      setStep("verify")
      toast.success("Code sent! Check your inbox.", { id: toastId })
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? "An error occurred.")
        : "An unexpected error occurred."
      toast.error(message, { id: toastId, duration: 6000 })
    }
  }

  return (
    <div className="mx-auto flex w-full flex-col gap-5">
      {step === "request" ? (
        <Form {...requestForm}>
          <form
            onSubmit={requestForm.handleSubmit(onRequestSubmit)}
            className="flex w-full flex-col gap-5"
          >
            <Header
              title="Welcome Back"
              subtitle="Sign in to your talent mobility space. We'll send a one-time verification code to your corporate email — no password needed."
              icon={<Lock1 size={24} variant="Bold" color="currentColor" />}
            />
            <FormField
              control={requestForm.control}
              name="email"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  label="Corporate Email"
                  placeholder="name@sofrecom.com"
                  type="email"
                  icon={<Sms size={20} variant="Bold" color="currentColor" />}
                  hasError={!!fieldState.error}
                />
              )}
            />
            <SubmitButton
              text="Send Verification Code"
              disabled={
                !requestForm.formState.isValid ||
                requestForm.formState.isSubmitting
              }
              loading={requestForm.formState.isSubmitting}
            />
            <div className="mt-1 flex items-center justify-center  gap-2 px-1">
              <ShieldTick size={16} variant="Bold" color="currentColor" className="shrink-0 text-primary" />
              <p className="text-muted-foreground text-xs">
                Passwordless authentication — secure, fast, and enterprise-grade.
              </p>
            </div>
          </form>
        </Form>
      ) : (
        <Verification email={emailValue} />
      )}
    </div>
  )
}
