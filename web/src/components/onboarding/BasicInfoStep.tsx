import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { User } from "iconsax-react"

import { Form, FormField } from "@/components/ui/form"
import InputField from "@/components/global/InputField"
import { OnboardingSchema, type OnboardingType } from "@/schema/onboarding"
import { useOnboardingStore } from "@/store/onboarding"
import { OnboardingFooter } from "@/components/onboarding/OnboardingFooter"
import Header from "@/components/auth/Header"

export function BasicInfoStep() {
  const { basicInfo, setBasicInfo, setStep } = useOnboardingStore()

  const form = useForm<OnboardingType>({
    mode: "onChange",
    resolver: zodResolver(OnboardingSchema),
    defaultValues: {
      first_name: basicInfo.first_name,
      last_name: basicInfo.last_name,
    },
  })

  const onSubmit = (values: OnboardingType) => {
    setBasicInfo(values)
    setStep("setup-choice")
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="mx-auto flex w-full flex-col gap-5"
      >
        <Header
          title="Welcome to Sofclimb"
          subtitle="Let's set up your profile. Start with your name."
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
                icon={<User size={20} />}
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
                icon={<User size={20} />}
                hasError={!!fieldState.error}
              />
            )}
          />
        </div>

        <OnboardingFooter
          canContinue={form.formState.isValid}
          onNext={form.handleSubmit(onSubmit)}
          nextLabel="Continue"
        />
      </form>
    </Form>
  )
}
