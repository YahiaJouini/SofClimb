import {
  useCreateCertification,
  useCertifications,
  useUpdateCertification,
} from "@/hooks/query/collaborator/useCertification"
import CertificationItem from "./CertificationItem"
import type { Certification } from "@/types/collaborator"
import { useState, useMemo } from "react"
import { CertificationDialog } from "./CertificationDialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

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
      <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-5">
        <div>
          <h2 className="text-lg font-semibold text-zinc-800">
            Certifications
          </h2>

          <div className="mt-2 flex gap-2">
            <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600">
              {stats.count} certifications
            </span>
            <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600">
              {stats.issuers} issuers
            </span>
          </div>
        </div>

        <Button
          variant="outline"
          className="flex items-center gap-2"
          onClick={() => setCreateOpen(true)}
        >
          <Plus size={16} />
          Add
        </Button>
      </div>

      {/* DIALOGS */}
      <CertificationDialog
        mode="create"
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={(data) => createCertification(data)}
      />

      {selected && (
        <CertificationDialog
          mode="update"
          open={!!selected}
          onOpenChange={(val) => {
            if (!val) setSelected(null)
          }}
          defaultValues={selected}
          onSubmit={(data) => updateCertification({ id: selected.id, data })}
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
