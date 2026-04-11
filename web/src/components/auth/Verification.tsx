import { useNavigate } from "@tanstack/react-router"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { AlertCircle } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { useAuthStore } from "@/store/auth"
import { authApi } from "@/api/auth"
import SubmitButton from "@/components/global/SubmitButton"
import axios from "axios"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"

type Props = {
  email: string
}
const Verification = ({ email }: Props) => {
  const navigate = useNavigate()
  const [emailVerification, setEmailVerification] = useState<{
    code: string
    loading: boolean
  }>({
    code: "",
    loading: false,
  })
  const { setAuth } = useAuthStore()
  const [isResending, setIsResending] = useState(false)

  const verifyEmail = async () => {
    const toastId = toast.loading("Verifying...")
    try {
      setEmailVerification({ ...emailVerification, loading: true })
      const { data: res } = await authApi.verifyOtp(
        email,
        emailVerification.code,
      )

      setAuth({ accessToken: res.data.access_token, user: res.data.user })
      toast.success("Identity verified successfully!", { id: toastId })

      setTimeout(() => {
        if (!res.data.user.is_onboarded) {
          navigate({ to: "/onboarding" })
        } else {
          navigate({
            to:
              res.data.user.system_role === "COLLABORATOR"
                ? "/collaborator/overview"
                : "/hr/overview",
          })
        }
      }, 500)
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.detail ?? "Invalid verification code.")
        : "An unexpected error occurred."
      toast.error(message, { id: toastId })
    } finally {
      setEmailVerification((prev) => ({ ...prev, loading: false }))
    }
  }

  const handleResendEmail = async () => {
    const toastId = toast.loading("Resending...")
    try {
      setIsResending(true)
      await authApi.requestOtp(email)
      toast.success("Verification code resent", { id: toastId })
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.detail ?? "Failed to resend.")
        : "An unexpected error occurred."
      toast.error(message, { id: toastId })
    } finally {
      setIsResending(false)
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold">Verification Required</h2>
        <p className="text-muted-foreground mt-2 text-sm">
          Verification code sent to{" "}
          <span className="text-foreground font-medium">{email}</span>
        </p>
      </div>
      <InputOTP
        onChange={(val) =>
          setEmailVerification((prev) => ({ ...prev, code: val }))
        }
        value={emailVerification.code}
        maxLength={6}
        pattern={REGEXP_ONLY_DIGITS}
      >
        <InputOTPGroup>
          <InputOTPSlot className="h-[56px] w-[56px] text-xl" index={0} />
          <InputOTPSlot className="h-[56px] w-[56px] text-xl" index={1} />
          <InputOTPSlot className="h-[56px] w-[56px] text-xl" index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot className="h-[56px] w-[56px] text-xl" index={3} />
          <InputOTPSlot className="h-[56px] w-[56px] text-xl" index={4} />
          <InputOTPSlot className="h-[56px] w-[56px] text-xl" index={5} />
        </InputOTPGroup>
      </InputOTP>

      <div className="w-full">
        <SubmitButton
          onClick={verifyEmail}
          disabled={
            emailVerification.code.length !== 6 ||
            emailVerification.loading ||
            isResending
          }
          text="Verify Identity"
          loading={emailVerification.loading}
        />
      </div>

      <div className="bg-secondary flex w-full items-start gap-2 rounded-md p-3 text-sm">
        <AlertCircle className="mt-0.5 h-[18px] w-[18px] flex-shrink-0 text-amber-500" />
        <p>
          Please check your spam or junk folder if you don't see the
          verification email in your inbox.
        </p>
      </div>
      <p className="text-sm">
        Didn&apos;t receive the code?{" "}
        <button
          type="button"
          disabled={emailVerification.loading || isResending}
          className="text-theme cursor-pointer font-medium hover:underline disabled:opacity-50"
          onClick={handleResendEmail}
        >
          {isResending ? "Resending..." : "Resend"}
        </button>
      </p>
    </div>
  )
}

export default Verification
