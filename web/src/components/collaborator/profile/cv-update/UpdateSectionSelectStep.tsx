import { Category2, InfoCircle } from "iconsax-react"

import {
  useCvProfileUpdateStore,
  ALL_CV_UPDATE_SECTIONS,
  type CvUpdateSection,
} from "@/store/cvProfileUpdate"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import Header from "@/components/auth/Header"

const SECTION_LABELS: Record<CvUpdateSection, { label: string; description: string }> = {
  "basic-info": {
    label: "Basic Information",
    description: "Name, phone, bio, LinkedIn & GitHub links",
  },
  education: {
    label: "Education",
    description: "Degrees, institutions, and dates",
  },
  experience: {
    label: "Work Experience",
    description: "Job roles, companies, and descriptions",
  },
  certifications: {
    label: "Certifications",
    description: "Professional certifications (AWS, Azure, etc.)",
  },
  trainings: {
    label: "Trainings",
    description: "Courses, bootcamps, and workshops",
  },
  skills: {
    label: "Skills",
    description: "Technical skills mapped to our taxonomy",
  },
}

export function UpdateSectionSelectStep() {
  const store = useCvProfileUpdateStore()
  const selectedSections = store.selectedSections

  const handleToggle = (section: CvUpdateSection) => {
    store.toggleSection(section)
  }

  const handleContinue = () => {
    store.goNext()
  }

  const hasSelection = Object.values(selectedSections).some(Boolean)

  return (
    <div className="flex flex-1 flex-col gap-6">
      <Header
        title="Select Sections to Update"
        subtitle="Choose which parts of your profile you'd like to fill from your CV. Unchecked sections will remain unchanged."
        align="left"
        icon={<Category2 size={22} variant="Bold" color="currentColor" />}
      />

      <div className="grid gap-3">
        {ALL_CV_UPDATE_SECTIONS.map((section) => {
          const { label, description } = SECTION_LABELS[section]
          const checked = selectedSections[section]

          return (
            <label
              key={section}
              className="border-border hover:border-primary/40 hover:bg-muted/40 flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3.5 transition-colors"
            >
              <Checkbox
                checked={checked}
                onCheckedChange={() => handleToggle(section)}
                className="mt-0.5"
              />
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{label}</span>
                <span className="text-muted-foreground text-xs">
                  {description}
                </span>
              </div>
            </label>
          )
        })}
      </div>

      <div className="bg-muted/30 border-border flex items-start gap-3 rounded-xl border px-4 py-3.5">
        <InfoCircle size={16} color="currentColor" className="text-muted-foreground mt-0.5 shrink-0" />
        <p className="text-muted-foreground text-sm leading-relaxed">
          Only the selected sections will be populated from your CV.
          You can still manually edit all data in subsequent steps.
        </p>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button onClick={handleContinue} disabled={!hasSelection}>
          Continue
        </Button>
      </div>
    </div>
  )
}
