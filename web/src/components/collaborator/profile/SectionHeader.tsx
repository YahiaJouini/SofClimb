import { Button } from "@/components/ui/button"
import { Add } from "iconsax-react"

type Props = {
  title: string
  onAdd: () => void
  children?: React.ReactNode
}

export default function SectionHeader({ title, onAdd, children }: Props) {
  return (
    <div className="mb-6 flex flex-row items-start justify-between gap-4">
      <div className="flex flex-col gap-2.5">
        <h2 className="text-foreground text-lg font-bold tracking-tight">
          {title}
        </h2>

        {children && (
          <div className="flex flex-wrap items-center gap-2">{children}</div>
        )}
      </div>

      <Button variant="secondary" onClick={onAdd}>
        <Add variant="Outline" color="currentColor" />
        <span>Add New</span>
      </Button>
    </div>
  )
}
