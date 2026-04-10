import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/helpers"
import type { Certification } from "@/types/collaborator"
import { Pencil, Trash2 } from "lucide-react"

type Props = {
  certification: Certification
  onEdit: (certification: Certification) => void
  onDelete: (certification: Certification) => void
}

export default function CertificationItem({ certification, onEdit, onDelete }: Props) {
  return (
    <div className="group flex flex-col gap-3 py-5">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-base leading-tight font-semibold tracking-wide text-zinc-900 uppercase">
          {certification.title}
        </h2>
        <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button
            onClick={() => onEdit(certification)}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            variant="ghost"
            size="icon"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            onClick={() => onDelete(certification)}
            className="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
            variant="ghost"
            size="icon"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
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
    </div>
  )
}
