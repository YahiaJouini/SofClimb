import { formatDate } from "@/lib/helpers"
import type { Certification } from "@/types/collaborator"
import ProfileItemCard from "../ProfileItemCard"

type Props = {
  certification: Certification
  onEdit: (certification: Certification) => void
  onDelete: (certification: Certification) => void
}

export default function CertificationItem({
  certification,
  onEdit,
  onDelete,
}: Props) {
  return (
    <ProfileItemCard
      onEdit={() => onEdit(certification)}
      onDelete={() => onDelete(certification)}
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-base leading-tight font-semibold tracking-wide text-zinc-900 uppercase">
          {certification.title}
        </h2>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <span className="text-sm font-medium text-zinc-800">
          {certification.issuer}
        </span>
        <span className="ml-auto font-mono text-xs tracking-tight text-zinc-400">
          {formatDate(certification.issue_date)}
          {certification.expiration_date &&
            ` — ${formatDate(certification.expiration_date)}`}
        </span>
      </div>

      {certification.credential_url && (
        <a
          href={certification.credential_url}
          target="_blank"
          rel="noopener noreferrer"
          className="w-fit text-xs text-zinc-400 underline underline-offset-2 hover:text-zinc-700"
        >
          View Credential
        </a>
      )}
    </ProfileItemCard>
  )
}
