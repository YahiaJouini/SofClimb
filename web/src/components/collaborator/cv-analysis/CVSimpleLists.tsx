import { DocumentText, TickCircle, Global } from "iconsax-react"
import type { ReactNode } from "react"

type SimpleListProps = {
  items: string[]
  icon: ReactNode
  emptyText: string
}

/** Renders a plain bulleted list with a leading icon per item. */
function SimpleList({ items, icon, emptyText }: SimpleListProps) {
  if (items.length === 0) {
    return <p className="text-muted-foreground text-sm">{emptyText}</p>
  }

  return (
    <ul className="flex flex-col gap-2">
      {items.map((item, idx) => (
        <li
          key={`${item}-${idx}`}
          className="flex items-start gap-2.5"
        >
          <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
          <span className="text-foreground text-sm leading-snug">{item}</span>
        </li>
      ))}
    </ul>
  )
}

// ── Individual section components ─────────────────────────────────────────────

export function CVEducationList({ items }: { items: string[] }) {
  return (
    <SimpleList
      items={items}
      icon={<DocumentText size="16" variant="Outline" color="currentColor" />}
      emptyText="No education entries detected."
    />
  )
}

export function CVCertificationList({ items }: { items: string[] }) {
  return (
    <SimpleList
      items={items}
      icon={<TickCircle size="16" variant="Outline" color="currentColor" />}
      emptyText="No certifications detected."
    />
  )
}

export function CVLanguageList({ items }: { items: string[] }) {
  return (
    <SimpleList
      items={items}
      icon={<Global size="16" variant="Outline" color="currentColor" />}
      emptyText="No languages detected."
    />
  )
}

export function CVSummaryText({ summary }: { summary: string }) {
  if (!summary.trim()) {
    return (
      <p className="text-muted-foreground flex items-center gap-2 text-sm">
        <DocumentText size="16" variant="Outline" color="currentColor" />
        No summary detected.
      </p>
    )
  }
  return (
    <p className="text-muted-foreground text-sm leading-relaxed">{summary}</p>
  )
}
