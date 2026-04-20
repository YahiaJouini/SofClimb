import {
  useCreateCertification,
  useCertifications,
  useUpdateCertification,
  useDeleteCertification,
} from "@/hooks/query/collaborator/useCertification"
import CertificationItem from "./CertificationItem"
import type { Certification } from "@/types/collaborator"
import { useState, useMemo } from "react"
import { CertificationDialog } from "./CertificationDialog"
import SectionHeader from "../SectionHeader"
import ProfileSectionCard from "../ProfileSectionCard"
import StatBadge from "../StatBadge"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { toast } from "sonner"
import { ProfileSectionSkeleton } from "@/components/skeleton/ProfileSkeleton"

export default function Certification() {
  const { data: items, isLoading, isError } = useCertifications()
  const [createOpen, setCreateOpen] = useState(false)
  const [selected, setSelected] = useState<Certification | null>(null)
  const [deletingId, setDeletingId] = useState<Certification["id"] | null>(null)
  const { mutateAsync: createCertification } = useCreateCertification()
  const { mutateAsync: updateCertification } = useUpdateCertification()
  const { mutateAsync: deleteCertification } = useDeleteCertification()

  const stats = useMemo(() => {
    if (!items || items.length === 0) {
      return { count: 0, issuers: 0 }
    }

    const issuers = new Set(items.map((c) => c.issuer)).size

    return {
      count: items.length,
      issuers,
    }
  }, [items])

  if (isLoading) {
    return <ProfileSectionSkeleton />
  }

  if (isError || !items) {
    return <div className="p-6 text-sm text-red-500">Something went wrong</div>
  }

  return (
    <ProfileSectionCard>
      {/* HEADER */}
      <SectionHeader title="Certifications" onAdd={() => setCreateOpen(true)}>
        <StatBadge>{stats.count} certifications</StatBadge>
        <StatBadge>{stats.issuers} issuers</StatBadge>
      </SectionHeader>

      {/* DIALOGS */}
      <CertificationDialog
        mode="create"
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={(data) => createCertification(data)}
      />

      {selected && (
        <CertificationDialog
          mode="update"
          open={!!selected}
          onOpenChange={(val) => {
            if (!val) setSelected(null)
          }}
          defaultValues={selected}
          onUpdate={(data) => updateCertification({ id: selected.id, data })}
        />
      )}

      <ConfirmDialog
        open={!!deletingId}
        onOpenChange={(val) => {
          if (!val) setDeletingId(null)
        }}
        onConfirm={async () => {
          if (!deletingId) return
          try {
            await deleteCertification(deletingId)
            toast.success("Certification deleted")
          } catch (e: any) {
            toast.error(e?.response?.data?.message || "Something went wrong.")
          }
        }}
      />

      {/* LIST */}
      {items.length === 0 ? (
        <div className="py-4 text-center text-sm text-zinc-500">
          No certifications yet.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((exp) => (
            <CertificationItem
              key={exp.id}
              certification={exp}
              onEdit={setSelected}
              onDelete={(exp) => setDeletingId(exp.id)}
            />
          ))}
        </div>
      )}
    </ProfileSectionCard>
  )
}
