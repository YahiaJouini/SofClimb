import { talentPoolFiltersSchema } from "@/schema/filters"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { Profile2User } from "iconsax-react"
import { useCallback, useState } from "react"

import { PageHeader } from "@/components/global/PageHeader"
import { UsersContent } from "@/components/hr/users/UsersContent"
import { VerifySkillsDialog } from "@/components/hr/users/VerifySkillsDialog"
import { CollaboratorPreviewDialog, useCollaboratorPreview } from "@/components/global/CollaboratorPreviewDialog"
import { useVerifySkill } from "@/hooks/mutations/hr/useHrCollaboratorMutations"
import type { TalentPoolFiltersType } from "@/schema/filters"
import type { TalentPoolItem } from "@/types/hr/talent-pool"

export const Route = createFileRoute("/_protected/_hr/hr/users")({
  staticData: { title: "Talent Pool" },
  validateSearch: (search) => talentPoolFiltersSchema.parse(search),
  component: HRTalentPoolPage,
})

function HRTalentPoolPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const preview = useCollaboratorPreview()

  const [verifyTarget, setVerifyTarget] = useState<TalentPoolItem | null>(null)

  const updateSearch = useCallback(
    (patch: Partial<TalentPoolFiltersType>) => {
      navigate({ to: ".", search: (prev: any) => ({ ...prev, ...patch }) })
    },
    [navigate],
  )

  const handleViewProfile = useCallback(
    (item: TalentPoolItem) => {
      preview.openPreview(item.id)
    },
    [preview],
  )

  const handleVerifySkills = useCallback(
    (item: TalentPoolItem) => {
      setVerifyTarget(item)
    },
    [],
  )

  const { mutateAsync: verifySkill } = useVerifySkill()

  const handleVerifySkill = useCallback(
    async (skillId: number, currentState: boolean) => {
      if (!verifyTarget) return
      await verifySkill({
        collaboratorId: verifyTarget.id,
        skillId,
        isVerified: !currentState,
      })
    },
    [verifySkill, verifyTarget],
  )

  return (
    <div className="flex w-full flex-col overflow-hidden">
      <PageHeader
        title="Talent Pool"
        description="View and manage all collaborators. Access profiles and verify skills."
        icon={Profile2User}
      />

      <UsersContent
        params={search}
        onPageChange={(page) => updateSearch({ page })}
        onPageSizeChange={(size) => updateSearch({ size, page: 1 })}
        onSearchChange={(value) => updateSearch({ search: value, page: 1 })}
        onDepartmentChange={(departmentId) =>
          updateSearch({ departmentId, page: 1 })
        }
        onPositionChange={(jobPositionId) =>
          updateSearch({ jobPositionId, page: 1 })
        }
        onViewProfile={handleViewProfile}
        onVerifySkills={handleVerifySkills}
      />

      <CollaboratorPreviewDialog {...preview.previewDialogProps} />

      <VerifySkillsDialog
        collaboratorId={verifyTarget?.id ?? null}
        open={verifyTarget !== null}
        onOpenChange={(open) => !open && setVerifyTarget(null)}
        onVerifySkill={handleVerifySkill}
      />
    </div>
  )
}
