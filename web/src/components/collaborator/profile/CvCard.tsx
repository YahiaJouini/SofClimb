import { useState, useRef } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FileText, Upload, Trash2, Globe, EyeOff } from "lucide-react"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import ProfileSectionCard from "./ProfileSectionCard"
import {
  useUploadCv,
  useDeleteCv,
  useUpdateCvPrivacy,
} from "@/hooks/query/collaborator/useCollaborator"
import { getFileUrl } from "@/lib/file-url"
import { toast } from "react-hot-toast"
import type { Collaborator } from "@/types/collaborator"

type CvCardProps = {
  collaborator: Collaborator
}

export function CvCard({ collaborator }: CvCardProps) {
  const [deleteOpen, setDeleteOpen] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const uploadCv = useUploadCv()
  const deleteCv = useDeleteCv()
  const updateCvPrivacy = useUpdateCvPrivacy()

  const hasCv = !!collaborator.cv_url

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const toastId = toast.loading("Uploading CV…")
    try {
      await uploadCv.mutateAsync(file)
      toast.success("CV uploaded!", { id: toastId })
    } catch {
      toast.error("Failed to upload CV", { id: toastId })
    }

    // Reset input so same file can be re-selected
    if (fileRef.current) fileRef.current.value = ""
  }

  const handleDelete = async () => {
    try {
      await deleteCv.mutateAsync()
      toast.success("CV removed")
    } catch {
      toast.error("Failed to remove CV")
    }
  }

  const handlePrivacyToggle = async () => {
    const toastId = toast.loading("Updating CV privacy…")
    try {
      await updateCvPrivacy.mutateAsync(!collaborator.is_cv_public)
      toast.success(
        collaborator.is_cv_public ? "CV is now private" : "CV is now public",
        { id: toastId },
      )
    } catch {
      toast.error("Failed to update CV privacy", { id: toastId })
    }
  }

  // Extract filename from cv_url (e.g. "/files/uid/documents/abc.pdf" → "abc.pdf")
  const cvFilename = collaborator.cv_url
    ? (collaborator.cv_url.split("/").pop() ?? "CV")
    : null

  return (
    <ProfileSectionCard className="space-y-3">
      <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
        CV / Resume
      </p>

      {hasCv ? (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="text-muted-foreground h-4 w-4 shrink-0" />
            <a
              href={getFileUrl(collaborator.cv_url)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary text-sm font-medium underline underline-offset-2"
            >
              {cvFilename}
            </a>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => fileRef.current?.click()}
              title="Replace CV"
            >
              <Upload className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-destructive hover:text-destructive h-7 w-7"
              onClick={() => setDeleteOpen(true)}
              title="Remove CV"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <p className="text-muted-foreground text-sm italic">Not uploaded</p>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            Upload CV
          </Button>
        </div>
      )}

      {/* Privacy badge (always visible) */}
      <div className="flex items-center justify-end">
        <Badge
          variant={collaborator.is_cv_public ? "default" : "secondary"}
          className="cursor-pointer gap-1 text-xs"
          onClick={handlePrivacyToggle}
        >
          {collaborator.is_cv_public ? (
            <Globe className="h-3 w-3" />
          ) : (
            <EyeOff className="h-3 w-3" />
          )}
          {collaborator.is_cv_public ? "Public" : "Private"}
        </Badge>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.doc,.docx"
        onChange={handleUpload}
        className="hidden"
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        resourceName="CV"
        onConfirm={handleDelete}
        title="Remove CV?"
        description="This will permanently remove your CV. You can upload a new one anytime."
        confirmText="Remove"
        successMessage="CV removed successfully."
      />
    </ProfileSectionCard>
  )
}
