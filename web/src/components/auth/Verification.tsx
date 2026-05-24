import { useNavigate, useRouter } from "@tanstack/react-router"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { AlertCircle } from "lucide-react"
import { useState } from "react"
import { toast } from "react-hot-toast"
import { useAuthStore } from "@/store/auth"
import { requestOtp, verifyOtp } from "@/api/auth"
import { getRoleLandingPath } from "@/lib/auth-redirect"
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
  const router = useRouter()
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
      const res = await verifyOtp(email, emailVerification.code)

      setAuth({ accessToken: res.access_token, user: res.user })
      toast.success("Identity verified successfully!", { id: toastId })

      // Force TanStack Router to re-run all beforeLoad guards
      // with the freshly-set auth state before navigating.
      await router.invalidate()

      if (!res.user.is_onboarded) {
        navigate({ to: "/onboarding" })
      } else {
        navigate({ to: getRoleLandingPath(res.user.system_role) })
      }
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
      await requestOtp(email)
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
    <div className="flex w-full flex-col items-center gap-6 ">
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

      <div className="bg-background flex w-full items-start gap-2 rounded-md p-3 text-sm">
        <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-primary" />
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
