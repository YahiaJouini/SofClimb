import { useState } from "react"
import { Button } from "@/components/ui/button"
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
import type { RejectionCategory } from "@/types/project"

const REJECTION_CATEGORIES: { value: RejectionCategory; label: string }[] = [
  { value: "SKILL_MISMATCH", label: "Skill Mismatch" },
  { value: "CAPACITY_ISSUE", label: "Capacity Issue" },
  { value: "PROFILE_INCOMPLETE", label: "Profile Incomplete" },
  { value: "POSITION_FILLED", label: "Position Filled" },
  { value: "OTHER", label: "Other" },
]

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
  const [category, setCategory] = useState<RejectionCategory | "">("")
  const [notes, setNotes] = useState<string>("")

  const handleConfirm = () => {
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
    >
      <div className="grid gap-6 py-4">
        <div className="space-y-2">
          <Label htmlFor="category" className="text-xs font-bold uppercase tracking-tight text-muted-foreground">
            Reason Category *
          </Label>
          <Select 
            value={category} 
            onValueChange={(val) => setCategory(val as RejectionCategory)}
          >
            <SelectTrigger id="category" className="h-11 w-full">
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
          <p className="text-[11px] text-muted-foreground italic">
            This category will be visible to the candidate in their dashboard.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="notes" className="text-xs font-bold uppercase tracking-tight text-muted-foreground">
            Internal Notes (Optional)
          </Label>
          <Textarea
            id="notes"
            placeholder="Add any internal remarks for other HR managers..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="min-h-32 resize-none p-3 focus:ring-1"
          />
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 pt-4 border-t">
        <Button
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          variant="destructive"
          onClick={handleConfirm}
          disabled={!category || isLoading}
        >
          {isLoading ? "Rejecting..." : "Confirm Rejection"}
        </Button>
      </div>
    </BaseDialog>
  )
}
