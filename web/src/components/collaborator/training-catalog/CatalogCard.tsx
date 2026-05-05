import { ExternalLink, GraduationCap, Globe, Building2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ENROLLMENT_STATUS_LABELS,
  ENROLLMENT_STATUS_VARIANT,
  TRAINING_TYPE_LABELS,
} from "@/config/constants"
import type { CatalogBrowseItem } from "@/types/collaborator/training-catalog"
import type { EnrollmentStatus } from "@/types/hr/training-catalog"

type Props = {
  item: CatalogBrowseItem
  onEnroll: (catalogId: string) => void
  enrolling?: boolean
}

export function CatalogCard({ item, onEnroll, enrolling }: Props) {
  const isEnrolled = item.enrollment_status !== null
  const statusLabel = item.enrollment_status
    ? ENROLLMENT_STATUS_LABELS[item.enrollment_status]
    : null

  const TypeIcon =
    item.training_type === "INTERNAL" ? Building2 : Globe

  return (
    <div className="main-card group flex flex-col gap-4 transition-shadow hover:shadow-lg">
      {/* ── Header ──────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="flex flex-col gap-0.5">
            <h3 className="text-foreground text-sm font-semibold leading-tight">
              {item.title}
            </h3>
            {item.category && (
              <span className="text-muted-foreground text-xs">
                {item.category.name}
              </span>
            )}
          </div>
        </div>

        <Badge
          variant={item.training_type === "INTERNAL" ? "default" : "secondary"}
          className="shrink-0 gap-1 text-xs"
        >
          <TypeIcon className="h-3 w-3" />
          {TRAINING_TYPE_LABELS[item.training_type]}
        </Badge>
      </div>

      {/* ── Description ─────────────────────────────────────── */}
      {item.description && (
        <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed">
          {item.description}
        </p>
      )}

      {/* ── Skills ──────────────────────────────────────────── */}
      {item.skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {item.skills.map((s) => (
            <Badge
              key={s.skill_id}
              variant="outline"
              className="gap-1 text-xs"
            >
              {s.skill_name}
              <span className="text-primary font-semibold">
                Lv.{s.proficiency_granted}
              </span>
            </Badge>
          ))}
        </div>
      )}

      {/* ── Footer ──────────────────────────────────────────── */}
      <div className="mt-auto flex items-center justify-between border-t pt-3">
        {item.url ? (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary inline-flex items-center gap-1 text-xs font-medium hover:underline"
          >
            <ExternalLink className="h-3 w-3" />
            Open Platform
          </a>
        ) : (
          <span />
        )}

        {isEnrolled ? (
          <Badge
            variant={
              ENROLLMENT_STATUS_VARIANT[
                item.enrollment_status as EnrollmentStatus
              ]
            }
            className="text-xs"
          >
            {statusLabel}
          </Badge>
        ) : (
          <Button
            size="sm"
            className="h-8 gap-1.5 text-xs shadow-sm"
            onClick={() => onEnroll(item.id)}
            disabled={enrolling}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Enroll
          </Button>
        )}
      </div>
    </div>
  )
}
