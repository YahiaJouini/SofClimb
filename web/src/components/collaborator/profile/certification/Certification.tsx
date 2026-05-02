import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { ProfileSectionSkeleton } from "@/components/skeleton/ProfileSkeleton"
import {
  useCertifications,
  useCreateCertification,
  useDeleteCertification,
  useUpdateCertification,
} from "@/hooks/query/collaborator/useCertification"
import type { Certification } from "@/types/collaborator"
import { useMemo, useState } from "react"
import ProfileSectionCard from "../ProfileSectionCard"
import SectionHeader from "../SectionHeader"
import StatBadge from "../StatBadge"
import { CertificationDialog } from "./CertificationDialog"
import CertificationItem from "./CertificationItem"
import { Award } from "iconsax-react"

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
    return (
      <ProfileSectionCard>
        <div className="text-destructive p-6 text-sm font-medium">
          Failed to load certifications.
        </div>
      </ProfileSectionCard>
    )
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
        onOpenChange={(val) => !val && setDeletingId(null)}
        resourceName="Certification"
        successMessage="Certification deleted"
        onConfirm={() => deleteCertification(deletingId!)}
      />

      {/* LIST */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <div className="bg-secondary text-muted-foreground flex size-12 items-center justify-center rounded-full">
            <Award size="24" variant="Outline" color="currentColor" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">
            No certifications documented yet.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-6 pt-2">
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
