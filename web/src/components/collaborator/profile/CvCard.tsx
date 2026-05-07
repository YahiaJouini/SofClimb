import { useState, useRef } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DocumentText,
  DocumentUpload,
  Trash,
  Global,
  EyeSlash,
} from "iconsax-react"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { MediaViewer } from "@/components/global/MediaViewer"
import ProfileSectionCard from "./ProfileSectionCard"
import {
  useUploadCv,
  useDeleteCv,
  useUpdateCvPrivacy,
} from "@/hooks/query/collaborator/useCollaborator"
import { toast } from "react-hot-toast"
import type { Collaborator } from "@/types/collaborator"

type CvCardProps = {
  collaborator: Collaborator
}

export function CvCard({ collaborator }: CvCardProps) {
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [viewingCv, setViewingCv] = useState(false)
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
    <ProfileSectionCard className="group relative flex flex-col space-y-5 p-6">
      <h3 className="text-muted-foreground text-xs font-bold tracking-widest uppercase">
        CV / Resume
      </h3>

      {hasCv ? (
        <div className="bg-muted/30 flex items-center justify-between rounded-xl border border-dashed p-4">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
              <DocumentText size="20" variant="Bold" color="currentColor" />
            </div>
            <button
              onClick={() => setViewingCv(true)}
              className="text-foreground hover:text-primary text-sm font-semibold underline-offset-4 transition-colors hover:underline"
            >
              {cvFilename}
            </button>
          </div>

          <div className="flex items-center gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-primary/10 hover:text-primary h-8 w-8"
              onClick={() => fileRef.current?.click()}
              title="Replace CV"
            >
              <DocumentUpload
                size="18"
                variant="Outline"
                color="currentColor"
              />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 w-8"
              onClick={() => setDeleteOpen(true)}
              title="Remove CV"
            >
              <Trash size="18" variant="Outline" color="currentColor" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="bg-muted/30 flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-8">
          <div className="bg-secondary text-muted-foreground flex h-12 w-12 items-center justify-center rounded-full">
            <DocumentText size="24" variant="Outline" color="currentColor" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">
            Not uploaded
          </p>
          <Button
            variant="outline"
            className="mt-1 gap-2"
            onClick={() => fileRef.current?.click()}
          >
            <DocumentUpload size="16" variant="Outline" color="currentColor" />
            Upload CV
          </Button>
        </div>
      )}

      {/* Privacy badge (always visible) */}
      <div className="flex items-center justify-end">
        <Badge
          variant={collaborator.is_cv_public ? "default" : "secondary"}
          className="cursor-pointer gap-1.5 px-3 py-1 text-xs font-semibold transition-all hover:opacity-80"
          onClick={handlePrivacyToggle}
        >
          {collaborator.is_cv_public ? (
            <Global size="14" variant="Bold" color="currentColor" />
          ) : (
            <EyeSlash size="14" variant="Bold" color="currentColor" />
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

      {collaborator.cv_url && (
        <MediaViewer
          open={viewingCv}
          onOpenChange={setViewingCv}
          url={collaborator.cv_url}
          title={cvFilename || "CV / Resume"}
          type="pdf"
        />
      )}
    </ProfileSectionCard>
  )
}
