import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { User, InfoCircle } from "iconsax-react"
import { z } from "zod"

import { Form } from "@/components/ui/form"
import { useCvProfileUpdateStore } from "@/store/cvProfileUpdate"
import Header from "@/components/auth/Header"
import { Button } from "@/components/ui/button"
import { CvBasicInfoFormBody } from "@/components/global/CvBasicInfoFormBody"

const BasicInfoSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  phone: z.string().optional(),
  bio: z.string().optional(),
  linkedin_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  github_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
})

type BasicInfoType = z.infer<typeof BasicInfoSchema>

export function UpdateBasicInfoStep() {
  const store = useCvProfileUpdateStore()

  const form = useForm<BasicInfoType>({
    mode: "onChange",
    resolver: zodResolver(BasicInfoSchema),
    defaultValues: {
      first_name: store.extractedInfo.first_name,
      last_name: store.extractedInfo.last_name,
      phone: store.extractedInfo.phone || "",
      bio: store.extractedInfo.bio || "",
      linkedin_url: store.extractedInfo.linkedin_url || "",
      github_url: store.extractedInfo.github_url || "",
    },
  })

  const onSubmit = (values: BasicInfoType) => {
    store.setExtractedInfo(values)
    store.goNext()
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-1 flex-col gap-5"
      >
        <Header
          title="Review Basic Information"
          subtitle="We extracted your contact info and bio from your CV. Verify and correct them before continuing."
          align="left"
          icon={<User size={22} variant="Bold" color="currentColor" />}
        />

        <CvBasicInfoFormBody form={form} showExtraFields={true} />

        <div className="bg-muted/30 border-border flex items-start gap-3 rounded-xl border px-4 py-3.5">
          <InfoCircle size={16} color="currentColor" className="text-muted-foreground mt-0.5 shrink-0" />
          <p className="text-muted-foreground text-sm leading-relaxed">
            <strong className="text-foreground">Next:</strong> You'll review the education, experience, certifications, and skills we extracted from your CV.
          </p>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button type="button" variant="ghost" onClick={() => store.goBack()}>
            Back
          </Button>
          <Button type="submit" disabled={!form.formState.isValid}>
            Continue
          </Button>
        </div>
      </form>
    </Form>
  )
}
