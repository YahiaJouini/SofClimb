import {
  useCreateCertification,
  useCertifications,
  useUpdateCertification,
} from "@/hooks/query/collaborator/useCertification"
import CertificationItem from "./CertificationItem"
import type { Certification } from "@/types/collaborator"
import { useState, useMemo } from "react"
import { CertificationDialog } from "./CertificationDialog"
import SectionHeader from "../SectionHeader"
import StatBadge from "@/components/collaborator/profile/StatBadge"

export default function Certification() {
  const { data: items, isLoading, isError } = useCertifications()
  const [createOpen, setCreateOpen] = useState(false)
  const [selected, setSelected] = useState<Certification | null>(null)
  const { mutateAsync: createCertification } = useCreateCertification()
  const { mutateAsync: updateCertification } = useUpdateCertification()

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
    return <div className="p-6 text-sm text-zinc-500">Loading...</div>
  }

  if (isError || !items) {
    return <div className="p-6 text-sm text-red-500">Something went wrong</div>
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white">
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

      {/* LIST */}
      {items.length === 0 ? (
        <div className="px-6 py-10 text-sm text-zinc-500">
          No certifications yet.
        </div>
      ) : (
        <div className="divide-y divide-zinc-200">
          {items.map((cert) => (
            <div key={cert.id} className="px-6 py-5">
              <CertificationItem certification={cert} onEdit={setSelected} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
