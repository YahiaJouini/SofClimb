import Loader from "@/components/svg/Loader"
import { Button } from "@/components/ui/button"

type DialogFormActionsProps = {
  loading: boolean
  disabled?: boolean
  submitText?: string
  onCancel: () => void
}

export function DialogFormActions({
  loading,
  disabled,
  submitText = "Save Changes",
  onCancel,
}: DialogFormActionsProps) {
  return (
    <div className="mt-4 flex shrink-0 gap-3 pt-2">
      <Button
        type="button"
        variant="outline"
        className="flex-1"
        onClick={onCancel}
        disabled={loading}
      >
        Cancel
      </Button>
      <Button
        type="submit"
        className="flex-1 text-white"
        disabled={disabled || loading}
      >
        {loading ? <Loader /> : submitText}
      </Button>
    </div>
  )
}
