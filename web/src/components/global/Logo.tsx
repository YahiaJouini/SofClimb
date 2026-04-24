import { Mountain } from "lucide-react"

export function Logo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className || ""}`}>
      <div className="bg-primary text-primary-foreground flex aspect-square size-8 shrink-0 items-center justify-center rounded-md shadow-sm">
        <Mountain className="h-5 w-5" strokeWidth={2.5} />
      </div>
      <div className="grid flex-1 text-left text-lg leading-tight group-data-[collapsible=icon]:hidden">
        <span className="text-foreground truncate font-bold tracking-tight">
          Sof<span className="text-primary">climb</span>
        </span>
      </div>
    </div>
  )
}
