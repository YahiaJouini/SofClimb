import { useState, useEffect } from "react"
import { toast } from "react-hot-toast"
import { BaseDialog } from "@/components/global/BaseDialog"
import { CollaboratorSearch } from "../CollaboratorSearch"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { Label } from "@/components/ui/label"
import type { CollaboratorTiny } from "@/types/collaborator"

type DirectAssignDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  roleTitle: string
  onAssign: (collaboratorId: string) => Promise<any>
}

export function DirectAssignDialog({
  open,
  onOpenChange,
  roleTitle,
  onAssign,
}: DirectAssignDialogProps) {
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
      description={`Assign a collaborator to "${roleTitle}". This will immediately fulfill the role.`}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleSubmit()
        }}
        className="flex flex-1 flex-col gap-4"
      >
        <div className="flex flex-col gap-1.5">
          <Label className="text-sm font-medium">Select Collaborator</Label>
          <CollaboratorSearch
            onSelect={setSelected}
            selectedCollaborator={selected}
            onClear={() => setSelected(null)}
          />
        </div>

        <DialogFormActions
          loading={loading}
          disabled={!selected || loading}
          submitText="Assign"
          onCancel={() => onOpenChange(false)}
        />
      </form>
    </BaseDialog>
  )
}
