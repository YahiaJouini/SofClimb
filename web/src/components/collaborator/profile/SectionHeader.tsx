import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

type Props = {
  title: string
  onAdd: () => void
  children?: React.ReactNode
}

export default function SectionHeader({ title, onAdd, children }: Props) {
  return (
    <div className="mb-5 flex items-center justify-between border-b pb-5">
      <div>
        <h2 className="text-foreground text-lg font-semibold">{title}</h2>

        {children && <div className="mt-2 flex gap-2">{children}</div>}
      </div>

      <Button
        variant="outline"
        size="sm"
        className="gap-1.5 rounded-md!"
        onClick={onAdd}
      >
        <Plus size={14} />
        Add
      </Button>
    </div>
  )
}
