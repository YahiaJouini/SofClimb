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
  Building,
  Calendar,
} from "iconsax-react"

import { Button } from "@/components/ui/button"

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
      className={`rounded-xl border p-5 transition-colors ${
        invalidCount > 0
          ? "border-destructive/40 bg-destructive/[0.02]"
          : "border-border/50"
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="bg-secondary/80 text-muted-foreground flex size-8 items-center justify-center rounded-lg">
            <Icon size={16} variant="Bold" color="currentColor" />
          </div>
          <h3 className="text-sm font-bold tracking-tight">{title}</h3>
          <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px] font-medium">
            {count}
          </span>
          {invalidCount > 0 && (
            <span className="bg-destructive/10 text-destructive flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold">
              <Warning2 size={12} variant="Bold" color="currentColor" />
              {invalidCount} incomplete
            </span>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onAdd}
          className="text-primary h-7 gap-1.5 text-xs"
        >
          <Add size={14} color="currentColor" />
          Add
        </Button>
      </div>
      {children}
    </div>
  )
}

// ── Item card ────────────────────────────────────────────────────────────────

function ItemCard({
  icon: Icon,
  primary,
  secondary,
  meta,
  validation,
  onEdit,
  onDelete,
}: {
  icon: React.ElementType
  primary: string
  secondary?: string
  meta?: string
  validation: ItemValidation
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <div
      className={`group border-border/50 hover:border-border relative flex flex-col rounded-xl border p-4 transition-colors ${
        !validation.valid
          ? "border-destructive/30 bg-destructive/[0.02]"
          : "hover:bg-secondary/40"
      }`}
    >
      {/* Action buttons (top-right, reveal on hover) */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onEdit}
          aria-label={validation.valid ? "Edit" : "Fix missing fields"}
          className={`size-8 ${
            !validation.valid
              ? "text-destructive hover:text-destructive/80"
              : ""
          }`}
        >
          <Edit2 size={15} variant="Outline" color="currentColor" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onDelete}
          aria-label="Delete"
          className="text-muted-foreground hover:text-destructive size-8"
        >
          <Trash size={15} variant="Outline" color="currentColor" />
        </Button>
      </div>

      <div className="flex items-start gap-3.5 pr-20">
        {/* Icon bubble */}
        <div className="bg-secondary/80 text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-xl">
          <Icon size={18} variant="Bold" color="currentColor" />
        </div>

        {/* Content */}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-1.5">
            {validation.valid ? (
              <TickCircle
                size={13}
                variant="Bold" color="currentColor"
                className="shrink-0 text-green-500"
              />
            ) : (
              <Warning2
                size={13}
                variant="Bold" color="currentColor"
                className="text-destructive shrink-0"
              />
            )}
            <p
              className={`truncate text-sm font-semibold tracking-tight ${
                !primary ? "text-destructive italic" : "text-foreground"
              }`}
            >
              {primary || "Missing required field"}
            </p>
          </div>

          {/* Secondary info with icon */}
          {secondary && (
            <div className="text-muted-foreground ml-5 flex items-center gap-1.5 text-xs font-medium">
              <Building
                size={13}
                variant="Outline" color="currentColor"
              />
              <span className="text-foreground/90 truncate">{secondary}</span>
            </div>
          )}

          {/* Date meta with icon */}
          {meta && (
            <div className="text-muted-foreground ml-5 flex items-center gap-1.5 text-xs">
              <Calendar
                size={13}
                variant="Outline" color="currentColor"
              />
              <span className="font-mono text-[11px] tracking-tight">
                {meta}
              </span>
            </div>
          )}

          {/* Validation errors */}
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
      </div>
    </div>
  )
}

// ── Shared Component ─────────────────────────────────────────────────────────

type DialogState<T> = {
  open: boolean
  mode: "create" | "update"
  index: number
  values: T | null
}

export type CvProfileReviewBodyProps = {
  educations: EducationType[]
  experiences: ExperienceType[]
  certifications: CertificationType[]
  trainings: TrainingType[]
  onAddEducation: (item: EducationType) => void
  onUpdateEducation: (index: number, item: EducationType) => void
  onRemoveEducation: (index: number) => void
  onAddExperience: (item: ExperienceType) => void
  onUpdateExperience: (index: number, item: ExperienceType) => void
  onRemoveExperience: (index: number) => void
  onAddCertification: (item: CertificationType) => void
  onUpdateCertification: (index: number, item: CertificationType) => void
  onRemoveCertification: (index: number) => void
  onAddTraining: (item: TrainingType) => void
  onUpdateTraining: (index: number, item: TrainingType) => void
  onRemoveTraining: (index: number) => void
}

export function CvProfileReviewBody({
  educations,
  experiences,
  certifications,
  trainings,
  onAddEducation,
  onUpdateEducation,
  onRemoveEducation,
  onAddExperience,
  onUpdateExperience,
  onRemoveExperience,
  onAddCertification,
  onUpdateCertification,
  onRemoveCertification,
  onAddTraining,
  onUpdateTraining,
  onRemoveTraining,
}: CvProfileReviewBodyProps) {
  // ── Validation ─────────────────────────────────────────────────────────────
  const eduValidations = useMemo(
    () => validateEducations(educations),
    [educations],
  )
  const expValidations = useMemo(
    () => validateExperiences(experiences),
    [experiences],
  )
  const certValidations = useMemo(
    () => validateCertifications(certifications),
    [certifications],
  )
  const trnValidations = useMemo(
    () => validateTrainings(trainings),
    [trainings],
  )

  const canContinue = useMemo(
    () =>
      isProfileReviewComplete(
        educations,
        experiences,
        certifications,
        trainings,
      ),
    [
      educations,
      experiences,
      certifications,
      trainings,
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
    <>
      <div className="flex flex-col gap-4">
        {/* ── Education ───────────────────────────────────────────────── */}
        <Section
          icon={Teacher}
          title="Education"
          count={educations.length}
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
          <div className="flex flex-col gap-2">
            {educations.length === 0 && (
              <p className="text-muted-foreground py-3 text-center text-xs">
                No education entries yet.
              </p>
            )}
            {educations.map((e, i) => (
              <ItemCard
                key={`edu-${i}`}
                icon={Book}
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
                onDelete={() => onRemoveEducation(i)}
              />
            ))}
          </div>
        </Section>

        {/* ── Experience ──────────────────────────────────────────────── */}
        <Section
          icon={Briefcase}
          title="Work Experience"
          count={experiences.length}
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
          <div className="flex flex-col gap-2">
            {experiences.length === 0 && (
              <p className="text-muted-foreground py-3 text-center text-xs">
                No experience entries yet.
              </p>
            )}
            {experiences.map((e, i) => (
              <ItemCard
                key={`exp-${i}`}
                icon={Briefcase}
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
                onDelete={() => onRemoveExperience(i)}
              />
            ))}
          </div>
        </Section>

        {/* ── Certifications ──────────────────────────────────────────── */}
        <Section
          icon={Award}
          title="Certifications"
          count={certifications.length}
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
          <div className="flex flex-col gap-2">
            {certifications.length === 0 && (
              <p className="text-muted-foreground py-3 text-center text-xs">
                No certifications yet.
              </p>
            )}
            {certifications.map((c, i) => (
              <ItemCard
                key={`cert-${i}`}
                icon={Award}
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
                onDelete={() => onRemoveCertification(i)}
              />
            ))}
          </div>
        </Section>

        {/* ── Trainings ───────────────────────────────────────────────── */}
        <Section
          icon={Book}
          title="Trainings"
          count={trainings.length}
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
          <div className="flex flex-col gap-2">
            {trainings.length === 0 && (
              <p className="text-muted-foreground py-3 text-center text-xs">
                No trainings yet.
              </p>
            )}
            {trainings.map((t, i) => (
              <ItemCard
                key={`trn-${i}`}
                icon={Book}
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
                onDelete={() => onRemoveTraining(i)}
              />
            ))}
          </div>
        </Section>
      </div>

      {/* Validation warning */}
      {!canContinue && totalInvalid > 0 && (
        <div className="bg-destructive/5 text-destructive flex items-center gap-2 rounded-lg border border-destructive/20 px-3 py-2 text-xs">
          <Warning2 size={14} variant="Bold" className="shrink-0" color="currentColor" />
          <span>
            <strong>
              {totalInvalid} item{totalInvalid > 1 ? "s" : ""}
            </strong>{" "}
            {totalInvalid > 1 ? "have" : "has"} missing required fields. Please
            click the edit icon to complete them before proceeding.
          </span>
        </div>
      )}

      {/* ── Dialogs ───────────────────────────────────────────────────── */}
      {eduDialog.mode === "create" ? (
        <EducationDialog
          open={eduDialog.open}
          onOpenChange={(open) => setEduDialog((s) => ({ ...s, open }))}
          mode="create"
          onCreate={async (data) => {
            onAddEducation(data as EducationType)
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
              onUpdateEducation(eduDialog.index, data as EducationType)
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
            onAddExperience(data as ExperienceType)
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
              onUpdateExperience(expDialog.index, data as ExperienceType)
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
            onAddCertification(data as CertificationType)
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
              onUpdateCertification(certDialog.index, data as CertificationType)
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
            onAddTraining(data as TrainingType)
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
              onUpdateTraining(trnDialog.index, data as TrainingType)
            }}
          />
        )
      )}
    </>
  )
}
