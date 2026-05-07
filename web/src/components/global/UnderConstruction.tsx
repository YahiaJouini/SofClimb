import { Setting2 } from "iconsax-react"

export function UnderConstruction() {
  return (
    <div className="min-h-content-area flex flex-1 flex-col items-center justify-center px-4 text-center">
      <div className="bg-primary/5 ring-primary/5 mb-6 rounded-full p-6 ring-8">
        <Setting2
          size="48"
          className="text-primary"
          color="currentColor"
          variant="Bulk"
        />
      </div>
      <h2 className="mb-2 text-2xl font-bold tracking-tight">
        Under Construction
      </h2>
      <p className="text-muted-foreground mx-auto mb-8 max-w-md">
        We are currently building this module. Check back soon for new features
        and updates designed to enhance your experience.
      </p>
    </div>
  )
}
