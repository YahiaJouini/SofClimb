import { useState, useEffect } from "react"
import { toast } from "react-hot-toast"
import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { Label } from "@/components/ui/label"
import type { Collaborator, CollaboratorTiny } from "@/types/collaborator"
import { CollaboratorSelect } from "../CollaboratorSelect"

type DirectAssignDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  roleTitle: string
  onAssign: (collaboratorId: Collaborator["id"]) => Promise<any>
}

export function DirectAssignDialog({
  open,
  onOpenChange,
  roleTitle,
  onAssign,
}: DirectAssignDialogProps) {
  const FORM_ID = "direct-assign-form"
  const [selected, setSelected] = useState<CollaboratorTiny | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) setSelected(null)
  }, [open])

  const handleSubmit = async () => {
    if (!selected || loading) return
    setLoading(true)

    setLoading(true)
    try {
      await toast.promise(onAssign(selected.id), {
        loading: "Assigning collaborator...",
        success: "Collaborator assigned successfully!",
        error: (err) =>
          err?.response?.data?.message ?? "Failed to assign collaborator.",
      })

      onOpenChange(false)
    } catch (err) {
      console.error("Assignment failed:", err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={loading ? () => null : onOpenChange}
      title="Direct Assignment"
      description={`Assign a collaborator to "${roleTitle}". The role will be fulfilled once all slots are filled.`}
      footer={
        <DialogFormActions
          formId={FORM_ID}
          loading={loading}
          disabled={!selected || loading}
          submitText="Assign"
          onCancel={() => onOpenChange(false)}
        />
      }
    >
      <form
        id={FORM_ID}
        onSubmit={(e) => {
          e.preventDefault()
          handleSubmit()
        }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col gap-2">
          <Label className="text-sm font-medium">Select Collaborator</Label>
          <CollaboratorSelect value={selected} onChange={setSelected} />
          {!selected && !loading && (
            <p className="text-muted-foreground text-[12px]">
              Please choose a team member to proceed.
            </p>
          )}
        </div>
      </form>
    </BaseDialog>
  )
}
