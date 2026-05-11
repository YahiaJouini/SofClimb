import {
  DocumentText1,
  Edit,
  Magicpen,
  Clock,
  Flash,
  InfoCircle,
  TickCircle,
  Category2,
} from "iconsax-react"

import { useOnboardingStore } from "@/store/onboarding"
import { OnboardingFooter } from "@/components/onboarding/OnboardingFooter"
import Header from "@/components/auth/Header"

export function SetupChoiceStep() {
  const { setSetupMode, setStep } = useOnboardingStore()

  const handleCvPath = () => {
    setSetupMode("cv")
    setStep("cv-upload")
  }

  const handleManualPath = () => {
    setSetupMode("manual")
    setStep("basic-info")
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <Header
        title="Welcome to Sofclimb"
        subtitle="Your profile is the foundation for skill-gap analysis, project matching, and career growth. Choose how you'd like to set it up."
        align="left"
        icon={<Flash size={22} variant="Bold" color="currentColor" />}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* CV Path */}
        <button
          type="button"
          onClick={handleCvPath}
          className="group relative flex flex-col items-start gap-5 rounded-xl border-2 p-7 text-left transition-all duration-200 hover:border-primary hover:bg-primary/5 hover:shadow-lg hover:shadow-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary border-primary/30"
        >
          <div className="bg-gradient-to-br from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110">
            <DocumentText1 size={28} variant="Bold" color="currentColor" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-base font-bold">Setup with CV</p>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Upload your resume and our AI will automatically extract your education,
              work experience, certifications, and skills — saving you significant setup time.
            </p>
          </div>
          {/* Feature list */}
          <ul className="flex flex-col gap-1.5 text-xs text-muted-foreground">
            {[
              { icon: Magicpen, text: "AI-powered extraction in seconds" },
              { icon: Category2, text: "Skills mapped to company taxonomy" },
              { icon: TickCircle, text: "Review and edit everything before saving" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon size={13} variant="Bold" className="text-primary shrink-0" color="currentColor" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          {/* Feature pills */}
          <div className="flex flex-wrap gap-1.5">
            <span className="text-primary/80 bg-primary/8 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium">
              <Magicpen size={11} color="currentColor" />
              AI-Powered
            </span>
            <span className="text-primary/80 bg-primary/8 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium">
              <Flash size={11} color="currentColor" />
              Recommended
            </span>
          </div>
          <span className="bg-primary text-primary-foreground absolute top-4 right-4 rounded-full px-3 py-1 text-[10px] font-semibold shadow-sm">
            Recommended
          </span>
        </button>

        {/* Manual Path */}
        <button
          type="button"
          onClick={handleManualPath}
          className="group relative flex flex-col items-start gap-5 rounded-xl border-2 border-dashed p-7 text-left transition-all duration-200 hover:border-muted-foreground/50 hover:bg-muted/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary border-muted-foreground/20"
        >
          <div className="bg-muted text-muted-foreground flex size-14 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110">
            <Edit size={28} variant="Bold" color="currentColor" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-base font-bold">Setup Manually</p>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Skip the CV for now — enter just your name and access the platform immediately.
              You can always enrich your profile later from your personal dashboard.
            </p>
          </div>
          {/* Feature list */}
          <ul className="flex flex-col gap-1.5 text-xs text-muted-foreground">
            {[
              { icon: Clock, text: "Takes less than 30 seconds" },
              { icon: TickCircle, text: "Full platform access right away" },
              { icon: InfoCircle, text: "Add CV data anytime from your dashboard" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon size={13} variant="Bold" className="text-muted-foreground/70 shrink-0" color="currentColor" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          {/* Feature pills */}
          <div className="flex flex-wrap gap-1.5">
            <span className="text-muted-foreground bg-muted flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium">
              <Clock size={11} color="currentColor" />
              Quick Start
            </span>
          </div>
        </button>
      </div>

      <OnboardingFooter
        canContinue={false}
        onNext={() => {}}
        nextLabel="Choose above"
      />
    </div>
  )
}
