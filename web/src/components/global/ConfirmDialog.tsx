import { useState } from "react"
import { Loader2 } from "lucide-react"
import toast from "react-hot-toast"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => Promise<any>
  resourceName: string
  title?: string
  description?: string
  confirmText?: string
  cancelText?: string
  successMessage?: string
  errorMessage?: string
}

export function ConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  resourceName,
  title = "Are you absolutely sure?",
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  successMessage,
  errorMessage,
}: Props) {
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    setLoading(true)
    try {
      await toast.promise(onConfirm(), {
        loading: `Processing ${resourceName}...`,
        success: () =>
          successMessage ?? `${resourceName} processed successfully.`,
        error: (err) => {
          return (
            errorMessage ??
            err?.response?.data?.message ??
            `Failed to process ${resourceName}.`
          )
        },
      })

      onOpenChange(false)
    } catch (error) {
      console.error("ConfirmDialog Error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={loading ? undefined : onOpenChange}>
      <AlertDialogContent className="sm:max-w-[425px]">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>
            {description ??
              `This action will affect "${resourceName}". This cannot be undone.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>{cancelText}</AlertDialogCancel>
          <Button
            onClick={handleConfirm}
            disabled={loading}
            variant="destructive"
            className="min-w-[100px]"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              confirmText
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
