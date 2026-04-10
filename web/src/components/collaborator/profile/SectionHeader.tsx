import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

type Props = {
  title: string
  onAdd: () => void
  children?: React.ReactNode
}

export default function SectionHeader({ title, onAdd, children }: Props) {
  return (
    <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-5">
      <div>
        <h2 className="text-lg font-semibold text-zinc-800">{title}</h2>

        {children && <div className="mt-2 flex gap-2">{children}</div>}
      </div>

      <Button
        variant="outline"
        className="flex items-center gap-2"
        onClick={onAdd}
      >
        <Plus size={16} />
        Add
      </Button>
    </div>
  )
}
