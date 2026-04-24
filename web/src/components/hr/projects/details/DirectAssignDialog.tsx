import { useState } from "react"
import { BaseDialog } from "@/components/global/BaseDialog"
import { CollaboratorSearch } from "../CollaboratorSearch"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { Label } from "@/components/ui/label"
import type { CollaboratorTiny } from "@/types/collaborator"

type DirectAssignDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  roleTitle: string
  onAssign: (collaboratorId: string) => Promise<void>
}

export function DirectAssignDialog({
  open,
  onOpenChange,
  roleTitle,
  onAssign,
}: DirectAssignDialogProps) {
  const [selected, setSelected] = useState<CollaboratorTiny | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!selected) return
    setLoading(true)
    try {
      await onAssign(selected.id)
      onOpenChange(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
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
          disabled={!selected}
          submitText="Assign"
          onCancel={() => onOpenChange(false)}
        />
      </form>
    </BaseDialog>
  )
}
