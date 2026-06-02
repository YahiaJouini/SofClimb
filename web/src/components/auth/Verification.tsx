import { useNavigate, useRouter } from "@tanstack/react-router"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { ShieldSecurity, Sms, Timer1, RefreshCircle } from "iconsax-react"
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
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex size-14 items-center justify-center rounded-xl bg-primary/10">
          <ShieldSecurity size={28} variant="Bold" color="currentColor" className="text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold">Check Your Inbox</h2>
          <p className="text-muted-foreground mt-1.5 text-[0.9rem] leading-relaxed">
            We sent a 6-digit verification code to{" "}
            <span className="text-foreground font-medium">{email}</span>
          </p>
        </div>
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

      <div className="flex w-full flex-col gap-2 px-1">
        <div className="flex items-center gap-2">
          <Sms size={16} variant="Bold" color="currentColor" className="shrink-0 text-primary" />
          <p className="text-muted-foreground text-xs">
            Check your spam or junk folder if it doesn’t appear within a minute.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Timer1 size={16} variant="Bold" color="currentColor" className="shrink-0 text-primary" />
          <p className="text-muted-foreground text-xs">
            The code expires in 5 minutes. Request a new one if it lapses.
          </p>
        </div>
      </div>
      <p className="flex items-center gap-1.5 text-sm">
        <RefreshCircle size={18} variant="Bold" color="currentColor" className="text-muted-foreground" />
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
