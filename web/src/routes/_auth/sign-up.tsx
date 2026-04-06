import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { zodResolver } from "@hookform/resolvers/zod"
import { Lock, Mail, User } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import Header from "@/components/auth/Header"
import InputField from "@/components/global/InputField"
import SubmitButton from "@/components/global/SubmitButton"
import { Form, FormField } from "../../components/ui/form"
import { INITIAL_VALUES, SignUpSchema, type SignUpType } from "@/schema/sign-up"
import axios from "axios"
import { useAuthStore } from "@/store/auth"
import type { AuthResponse } from "@/types/auth"
import { authClient } from "@/lib/axios"

export const Route = createFileRoute("/_auth/sign-up")({
  component: SignUp,
})

function SignUp() {
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()
  const form = useForm({
    mode: "onSubmit",
    resolver: zodResolver(SignUpSchema),
    defaultValues: INITIAL_VALUES,
  })

  const onSubmit = async (values: SignUpType) => {
    toast.promise(
      async () => {
        const { data: res } = await authClient.post<AuthResponse>(
          "/auth/register",
          values,
        )
        setAuth({ accessToken: res.data.access_token, user: res.data.user })
      },
      {
        loading: "Creating account...",
        success: () => {
          navigate({ to: "/collaborator/overview" })
          return "Account created successfully"
        },
        error: (err: any) => {
          if (axios.isAxiosError(err)) {
            return (
              err.response?.data?.error ||
              "An error occurred during account creation"
            )
          }
          return "An unexpected error occurred"
        },
      },
    )
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, (err) => {
          toast.error("Please fill the form correctly", {
            description: err.root?.message,
          })
        })}
        className="mx-auto flex w-full flex-col gap-5"
      >
        <Header
          title="Create Account"
          subtitle="Get started with your free account"
        />

        <div className="flex flex-col gap-5">
          <div className="flex gap-4">
            <FormField
              control={form.control}
              name="first_name"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  label="First Name"
                  placeholder="John"
                  icon={<User className="h-5 w-5" />}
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
                  icon={<User className="h-5 w-5" />}
                  hasError={!!fieldState.error}
                />
              )}
            />
          </div>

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
        </div>

        <SubmitButton
          text="Create Account"
          disabled={!form.formState.isValid}
          loading={form.formState.isSubmitting}
        />

        <div className="text-center text-sm">
          Already have an account?{" "}
          <Link
            to="/sign-in"
            className="text-theme font-medium hover:underline"
          >
            Sign In
          </Link>
        </div>
      </form>
    </Form>
  )
}
