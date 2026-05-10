import Loader from "@/components/svg/Loader"
import { CloseCircle, TickCircle } from "iconsax-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Props = {
  loading: boolean
  disabled?: boolean
  submitText?: string
  onCancel: () => void
  formId: string
}

export function DialogFormActions({
  loading,
  disabled,
  submitText = "Save Changes",
  onCancel,
  formId,
}: Props) {
  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        disabled={loading}
      >
        <CloseCircle variant="Outline" color="currentColor" />
        Cancel
      </Button>

      <Button form={formId} type="submit" disabled={disabled || loading} className="relative">
        <div
          className={cn(
            "flex items-center gap-2 transition-opacity",
            loading && "invisible",
          )}
        >
          <TickCircle variant="Outline" color="currentColor" />
          <span className="font-semibold">{submitText}</span>
        </div>

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader />
          </div>
        )}
      </Button>
    </>
  )
}
