import { useMemo, useState } from "react"
import {
  Teacher,
  Briefcase,
  Award,
  Book,
  Add,
  Edit2,
  Trash,
  Warning2,
  TickCircle,
} from "iconsax-react"

import { useOnboardingStore } from "@/store/onboarding"
import { Button } from "@/components/ui/button"
import { OnboardingFooter } from "@/components/onboarding/OnboardingFooter"
import Header from "@/components/auth/Header"
import type { EducationType } from "@/schema/education"
import type { ExperienceType } from "@/schema/experience"
import type { CertificationType } from "@/schema/certification"
import type { TrainingType } from "@/schema/training"
import {
  validateEducations,
  validateExperiences,
  validateCertifications,
  validateTrainings,
  isProfileReviewComplete,
  type ItemValidation,
} from "@/lib/onboarding-validation"

import { EducationDialog } from "@/components/collaborator/profile/education/EducationDialog"
import { ExperienceDialog } from "@/components/collaborator/profile/experience/ExperienceDialog"
import { CertificationDialog } from "@/components/collaborator/profile/certification/CertificationDialog"
import { TrainingDialog } from "@/components/collaborator/profile/training/TrainingDialog"

// ── Section wrapper ──────────────────────────────────────────────────────────

function Section({
  icon: Icon,
  title,
  count,
  invalidCount,
  onAdd,
  children,
}: {
  icon: React.ElementType
  title: string
  count: number
  invalidCount: number
  onAdd: () => void
  children: React.ReactNode
}) {
  return (
    <div
      className={`rounded-lg border p-4 transition-colors ${
        invalidCount > 0
          ? "border-destructive/40 bg-destructive/[0.02]"
          : ""
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon size={16} className="text-primary" variant="Bold" />
          <h3 className="text-sm font-semibold">{title}</h3>
          <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px] font-medium">
            {count}
          </span>
          {invalidCount > 0 && (
            <span className="bg-destructive/10 text-destructive flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold">
              <Warning2 size={12} variant="Bold" />
              {invalidCount} incomplete
            </span>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onAdd}
          className="text-primary h-7 gap-1 text-xs"
        >
          <Add size={14} />
          Add
        </Button>
      </div>
      {children}
    </div>
  )
}

// ── Item card ────────────────────────────────────────────────────────────────

function ItemCard({
  primary,
  secondary,
  meta,
  validation,
  onEdit,
  onDelete,
}: {
  primary: string
  secondary?: string
  meta?: string
  validation: ItemValidation
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <div
      className={`group flex items-start justify-between rounded-md px-3 py-2.5 transition-colors ${
        validation.valid
          ? "bg-muted/30"
          : "bg-destructive/5 border border-destructive/30"
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {validation.valid ? (
            <TickCircle
              size={14}
              variant="Bold"
              className="shrink-0 text-green-500"
            />
          ) : (
            <Warning2
              size={14}
              variant="Bold"
              className="text-destructive shrink-0"
            />
          )}
          <p
            className={`truncate text-sm font-medium ${
              !primary ? "text-destructive italic" : ""
            }`}
          >
            {primary || "Missing required field"}
          </p>
        </div>
        {secondary && (
          <p className="text-muted-foreground ml-5 truncate text-xs">
            {secondary}
          </p>
        )}
        {meta && (
          <p className="text-muted-foreground ml-5 mt-0.5 text-[10px]">
            {meta}
          </p>
        )}
        {!validation.valid && (
          <div className="ml-5 mt-1 flex flex-wrap gap-1">
            {validation.errors.map((err) => (
              <span
                key={err}
                className="text-destructive bg-destructive/10 rounded px-1.5 py-0.5 text-[10px]"
              >
                {err}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          onClick={onEdit}
          className={`rounded p-1 ${
            !validation.valid
              ? "text-destructive hover:text-destructive/80"
              : "text-muted-foreground hover:text-foreground"
          }`}
          title={validation.valid ? "Edit" : "Fix missing fields"}
        >
          <Edit2 size={14} />
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="text-muted-foreground hover:text-destructive rounded p-1"
        >
          <Trash size={14} />
        </button>
      </div>
    </div>
  )
}

// ── Main component ───────────────────────────────────────────────────────────

type DialogState<T> = {
  open: boolean
  mode: "create" | "update"
  index: number
  values: T | null
}

export function ProfileReviewStep() {
  const store = useOnboardingStore()

  // ── Validation ─────────────────────────────────────────────────────────────
  const eduValidations = useMemo(
    () => validateEducations(store.educations),
    [store.educations],
  )
  const expValidations = useMemo(
    () => validateExperiences(store.experiences),
    [store.experiences],
  )
  const certValidations = useMemo(
    () => validateCertifications(store.certifications),
    [store.certifications],
  )
  const trnValidations = useMemo(
    () => validateTrainings(store.trainings),
    [store.trainings],
  )

  const canContinue = useMemo(
    () =>
      isProfileReviewComplete(
        store.educations,
        store.experiences,
        store.certifications,
        store.trainings,
      ),
    [
      store.educations,
      store.experiences,
      store.certifications,
      store.trainings,
    ],
  )

  const totalInvalid = useMemo(() => {
    return (
      eduValidations.filter((v) => !v.valid).length +
      expValidations.filter((v) => !v.valid).length +
      certValidations.filter((v) => !v.valid).length +
      trnValidations.filter((v) => !v.valid).length
    )
  }, [eduValidations, expValidations, certValidations, trnValidations])

  // Dialog states
  const [eduDialog, setEduDialog] = useState<DialogState<EducationType>>({
    open: false,
    mode: "create",
    index: -1,
    values: null,
  })
  const [expDialog, setExpDialog] = useState<DialogState<ExperienceType>>({
    open: false,
    mode: "create",
    index: -1,
    values: null,
  })
  const [certDialog, setCertDialog] = useState<DialogState<CertificationType>>(
    {
      open: false,
      mode: "create",
      index: -1,
      values: null,
    },
  )
  const [trnDialog, setTrnDialog] = useState<DialogState<TrainingType>>({
    open: false,
    mode: "create",
    index: -1,
    values: null,
  })

  const formatDateRange = (start?: string, end?: string) => {
    if (!start) return ""
    return end ? `${start} — ${end}` : `${start} — Present`
  }

  return (
    <div className="mx-auto flex w-full flex-col gap-5">
      <Header
        title="Review Your Profile"
        subtitle="We extracted the following from your CV. Edit or add anything that's missing."
      />

      <div className="flex flex-col gap-4">
        {/* ── Education ───────────────────────────────────────────────── */}
        <Section
          icon={Teacher}
          title="Education"
          count={store.educations.length}
          invalidCount={eduValidations.filter((v) => !v.valid).length}
          onAdd={() =>
            setEduDialog({
              open: true,
              mode: "create",
              index: -1,
              values: null,
            })
          }
        >
          <div className="flex flex-col gap-1.5">
            {store.educations.length === 0 && (
              <p className="text-muted-foreground py-2 text-center text-xs">
                No education entries yet.
              </p>
            )}
            {store.educations.map((e, i) => (
              <ItemCard
                key={`edu-${i}`}
                primary={e.degree}
                secondary={e.institution}
                meta={formatDateRange(e.start_date, e.end_date)}
                validation={eduValidations[i]}
                onEdit={() =>
                  setEduDialog({
                    open: true,
                    mode: "update",
                    index: i,
                    values: e,
                  })
                }
                onDelete={() => store.removeEducation(i)}
              />
            ))}
          </div>
        </Section>

        {/* ── Experience ──────────────────────────────────────────────── */}
        <Section
          icon={Briefcase}
          title="Work Experience"
          count={store.experiences.length}
          invalidCount={expValidations.filter((v) => !v.valid).length}
          onAdd={() =>
            setExpDialog({
              open: true,
              mode: "create",
              index: -1,
              values: null,
            })
          }
        >
          <div className="flex flex-col gap-1.5">
            {store.experiences.length === 0 && (
              <p className="text-muted-foreground py-2 text-center text-xs">
                No experience entries yet.
              </p>
            )}
            {store.experiences.map((e, i) => (
              <ItemCard
                key={`exp-${i}`}
                primary={e.role}
                secondary={e.company}
                meta={formatDateRange(e.start_date, e.end_date)}
                validation={expValidations[i]}
                onEdit={() =>
                  setExpDialog({
                    open: true,
                    mode: "update",
                    index: i,
                    values: e,
                  })
                }
                onDelete={() => store.removeExperience(i)}
              />
            ))}
          </div>
        </Section>

        {/* ── Certifications ──────────────────────────────────────────── */}
        <Section
          icon={Award}
          title="Certifications"
          count={store.certifications.length}
          invalidCount={certValidations.filter((v) => !v.valid).length}
          onAdd={() =>
            setCertDialog({
              open: true,
              mode: "create",
              index: -1,
              values: null,
            })
          }
        >
          <div className="flex flex-col gap-1.5">
            {store.certifications.length === 0 && (
              <p className="text-muted-foreground py-2 text-center text-xs">
                No certifications yet.
              </p>
            )}
            {store.certifications.map((c, i) => (
              <ItemCard
                key={`cert-${i}`}
                primary={c.title}
                secondary={c.issuer}
                meta={c.issue_date}
                validation={certValidations[i]}
                onEdit={() =>
                  setCertDialog({
                    open: true,
                    mode: "update",
                    index: i,
                    values: c,
                  })
                }
                onDelete={() => store.removeCertification(i)}
              />
            ))}
          </div>
        </Section>

        {/* ── Trainings ───────────────────────────────────────────────── */}
        <Section
          icon={Book}
          title="Trainings"
          count={store.trainings.length}
          invalidCount={trnValidations.filter((v) => !v.valid).length}
          onAdd={() =>
            setTrnDialog({
              open: true,
              mode: "create",
              index: -1,
              values: null,
            })
          }
        >
          <div className="flex flex-col gap-1.5">
            {store.trainings.length === 0 && (
              <p className="text-muted-foreground py-2 text-center text-xs">
                No trainings yet.
              </p>
            )}
            {store.trainings.map((t, i) => (
              <ItemCard
                key={`trn-${i}`}
                primary={t.title}
                secondary={t.location}
                meta={formatDateRange(t.start_date, t.end_date)}
                validation={trnValidations[i]}
                onEdit={() =>
                  setTrnDialog({
                    open: true,
                    mode: "update",
                    index: i,
                    values: t,
                  })
                }
                onDelete={() => store.removeTraining(i)}
              />
            ))}
          </div>
        </Section>
      </div>

      {/* Validation warning */}
      {!canContinue && totalInvalid > 0 && (
        <div className="bg-destructive/5 text-destructive flex items-center gap-2 rounded-lg border border-destructive/20 px-3 py-2 text-xs">
          <Warning2 size={14} variant="Bold" className="shrink-0" />
          <span>
            <strong>
              {totalInvalid} item{totalInvalid > 1 ? "s" : ""}
            </strong>{" "}
            {totalInvalid > 1 ? "have" : "has"} missing required fields. Please
            click the edit icon to complete them before proceeding.
          </span>
        </div>
      )}

      <OnboardingFooter
        canContinue={canContinue}
        onNext={() => store.setStep("skill-mapping")}
        nextLabel="Continue to Skills"
      />

      {/* ── Dialogs ───────────────────────────────────────────────────── */}
      {eduDialog.mode === "create" ? (
        <EducationDialog
          open={eduDialog.open}
          onOpenChange={(open) => setEduDialog((s) => ({ ...s, open }))}
          mode="create"
          onCreate={async (data) => {
            store.addEducation(data as EducationType)
          }}
        />
      ) : (
        eduDialog.values && (
          <EducationDialog
            open={eduDialog.open}
            onOpenChange={(open) => setEduDialog((s) => ({ ...s, open }))}
            mode="update"
            defaultValues={eduDialog.values as any}
            onUpdate={async (data) => {
              store.updateEducation(eduDialog.index, data as EducationType)
            }}
          />
        )
      )}

      {expDialog.mode === "create" ? (
        <ExperienceDialog
          open={expDialog.open}
          onOpenChange={(open) => setExpDialog((s) => ({ ...s, open }))}
          mode="create"
          onCreate={async (data) => {
            store.addExperience(data as ExperienceType)
          }}
        />
      ) : (
        expDialog.values && (
          <ExperienceDialog
            open={expDialog.open}
            onOpenChange={(open) => setExpDialog((s) => ({ ...s, open }))}
            mode="update"
            defaultValues={expDialog.values as any}
            onUpdate={async (data) => {
              store.updateExperience(expDialog.index, data as ExperienceType)
            }}
          />
        )
      )}

      {certDialog.mode === "create" ? (
        <CertificationDialog
          open={certDialog.open}
          onOpenChange={(open) => setCertDialog((s) => ({ ...s, open }))}
          mode="create"
          onCreate={async (data) => {
            store.addCertification(data as CertificationType)
          }}
        />
      ) : (
        certDialog.values && (
          <CertificationDialog
            open={certDialog.open}
            onOpenChange={(open) => setCertDialog((s) => ({ ...s, open }))}
            mode="update"
            defaultValues={certDialog.values as any}
            onUpdate={async (data) => {
              store.updateCertification(
                certDialog.index,
                data as CertificationType,
              )
            }}
          />
        )
      )}

      {trnDialog.mode === "create" ? (
        <TrainingDialog
          open={trnDialog.open}
          onOpenChange={(open) => setTrnDialog((s) => ({ ...s, open }))}
          mode="create"
          onCreate={async (data) => {
            store.addTraining(data as TrainingType)
          }}
        />
      ) : (
        trnDialog.values && (
          <TrainingDialog
            open={trnDialog.open}
            onOpenChange={(open) => setTrnDialog((s) => ({ ...s, open }))}
            mode="update"
            defaultValues={trnDialog.values as any}
            onUpdate={async (data) => {
              store.updateTraining(trnDialog.index, data as TrainingType)
            }}
          />
        )
      )}
    </div>
  )
}
