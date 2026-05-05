import { Setting2 } from "iconsax-react"

export function UnderConstruction() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-content-area text-center px-4">
      <div className="bg-primary/5 p-6 rounded-full mb-6 ring-8 ring-primary/5">
        <Setting2 size="48" className="text-primary" variant="Bulk" />
      </div>
      <h2 className="text-2xl font-bold tracking-tight mb-2">
        Under Construction
      </h2>
      <p className="text-muted-foreground max-w-md mx-auto mb-8">
        We are currently building this module. Check back soon for new features and updates designed to enhance your experience.
      </p>
    </div>
  )
}
