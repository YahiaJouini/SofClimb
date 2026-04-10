import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { Lock, Mail } from "lucide-react"
import Header from "@/components/auth/Header"
import InputField from "@/components/global/InputField"
import SubmitButton from "@/components/global/SubmitButton"
import { Form, FormField } from "@/components/ui/form"
import { INITIAL_VALUES, SignInSchema, type SignInType } from "@/schema/sign-in"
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
  const form = useForm({
    mode: "onSubmit",
    resolver: zodResolver(SignInSchema),
    defaultValues: INITIAL_VALUES,
  })

  const { setAuth, user } = useAuthStore()
  const navigate = useNavigate()
  console.log(user)

  const onSubmit = async (values: SignInType) => {
    const toastId = toast.loading("Signing in…")

    try {
      const { data: res } = await authClient.post<AuthResponse>(
        "/auth/login",
        values,
      )
      setAuth({ accessToken: res.data.access_token, user: res.data.user })
      toast.success("Welcome back!", { id: toastId })
      setTimeout(() => {
        navigate({
          to:
            res.data.user.system_role === "COLLABORATOR"
              ? "/collaborator/overview"
              : "/hr/overview",
        })
      }, 500)
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.error ?? "An error occurred during sign in.")
        : "An unexpected error occurred."

      toast.error(message, { id: toastId, duration: 6000 })
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, (err) => {
          console.log(err)
        })}
        className="mx-auto flex w-full flex-col gap-5"
      >
        <Header
          title="Welcome back"
          subtitle="Sign in to your account to continue"
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <InputField
              {...field}
              label="Email"
              placeholder="you@example.com"
              type="email"
              icon={<Mail className="h-5 w-5" />}
              hasError={!!fieldState.error}
            />
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field, fieldState }) => (
            <InputField
              {...field}
              label="Password"
              placeholder="Your password"
              type="password"
              icon={<Lock className="h-5 w-5" />}
              hasError={!!fieldState.error}
            />
          )}
        />
        <SubmitButton
          text="Sign In"
          disabled={!form.formState.isValid || form.formState.isSubmitting}
          loading={form.formState.isSubmitting}
        />

        <div className="text-center text-sm">
          <span className="text-muted-foreground">
            Don&apos;t have an account?{" "}
          </span>
          <Link
            to="/sign-up"
            className="text-theme font-medium hover:underline"
          >
            Create account
          </Link>
        </div>
      </form>
    </Form>
  )
}
