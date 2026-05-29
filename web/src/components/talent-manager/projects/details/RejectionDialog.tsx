import { useEffect, useState } from "react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import type { RejectionCategory } from "@/types/project"
import { REJECTION_CATEGORIES } from "@/config/constants"

export type RejectionData = {
  category: RejectionCategory
  notes: string
}

type RejectionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (data: RejectionData) => void
  isLoading: boolean
}

export function RejectionDialog({
  open,
  onOpenChange,
  onConfirm,
  isLoading,
}: RejectionDialogProps) {
  const FORM_ID = "rejection-form"
  const [category, setCategory] = useState<RejectionCategory>(
    REJECTION_CATEGORIES[0].value,
  )
  const [notes, setNotes] = useState<string>("")

  useEffect(() => {
    if (!open) {
      setCategory(REJECTION_CATEGORIES[0].value)
      setNotes("")
    }
  }, [open])

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault()
    if (category) {
      onConfirm({ category, notes })
    }
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Reject Application"
      description="Please provide a reason for rejecting this candidate. The category will be visible to the candidate, while internal notes are for HR only."
      footer={
        <DialogFormActions
          formId={FORM_ID}
          loading={isLoading}
          disabled={!category || isLoading}
          submitText="Confirm Rejection"
          onCancel={() => onOpenChange(false)}
        />
      }
    >
      <form
        id={FORM_ID}
        onSubmit={handleConfirm}
        className="flex flex-col gap-6"
      >
        <div className="space-y-2">
          <Label htmlFor="category">
            Reason Category <span className="text-destructive">*</span>
          </Label>
          <Select
            value={category}
            onValueChange={(val) => setCategory(val as RejectionCategory)}
            disabled={isLoading}
          >
            <SelectTrigger id="category" className="w-full">
              <SelectValue placeholder="Select a reason category" />
            </SelectTrigger>
            <SelectContent>
              {REJECTION_CATEGORIES.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-muted-foreground text-sm">
            Visible to the candidate in their dashboard.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">Internal Notes</Label>
          <Textarea
            id="notes"
            placeholder="Add any internal remarks for other HR managers..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={isLoading}
            className="min-h-30 resize-none bg-input/60 p-2 rounded-md"
          />
        </div>
      </form>
    </BaseDialog>
  )
}
