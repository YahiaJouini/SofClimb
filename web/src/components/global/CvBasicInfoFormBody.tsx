import { User } from "iconsax-react"
import type { UseFormReturn } from "react-hook-form"

import InputField from "@/components/global/InputField"
import { FormField } from "@/components/ui/form"

export type CvBasicInfoFormBodyProps = {
  form: UseFormReturn<any>
  showExtraFields?: boolean
}

export function CvBasicInfoFormBody({
  form,
  showExtraFields = true,
}: CvBasicInfoFormBodyProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

      {showExtraFields && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="phone"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  value={field.value || ""}
                  label="Phone"
                  placeholder="+1234567890"
                  type="text"
                  hasError={!!fieldState.error}
                />
              )}
            />
            <FormField
              control={form.control}
              name="linkedin_url"
              render={({ field, fieldState }) => (
                <InputField
                  {...field}
                  value={field.value || ""}
                  label="LinkedIn URL"
                  placeholder="https://linkedin.com/in/..."
                  type="url"
                  hasError={!!fieldState.error}
                />
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="github_url"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                value={field.value || ""}
                label="GitHub URL"
                placeholder="https://github.com/..."
                type="url"
                hasError={!!fieldState.error}
              />
            )}
          />

          <FormField
            control={form.control}
            name="bio"
            render={({ field, fieldState }) => (
              <InputField
                {...field}
                value={field.value || ""}
                label="Professional Summary / Bio"
                placeholder="A brief summary of your professional background..."
                type="text"
                isTextArea
                hasError={!!fieldState.error}
              />
            )}
          />
        </>
      )}
    </>
  )
}
