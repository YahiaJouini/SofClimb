import { BaseDialog } from "@/components/global/BaseDialog"
import MediaAttachmentList from "@/components/global/MediaAttachmentList"
import type { AttachmentOut } from "@/types/attachment"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  attachments: AttachmentOut[]
  title: string
}

export function AttachmentsViewerDialog({
  open,
  onOpenChange,
  attachments,
  title,
}: Props) {
  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Submitted Attachments"
      description={`Proof files for ${title}`}
      className="max-w-3xl"
    >
      <div className="flex flex-col gap-4">
        {attachments.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No attachments submitted.
          </p>
        ) : (
          <MediaAttachmentList attachments={attachments} />
        )}
      </div>
    </BaseDialog>
  )
}
