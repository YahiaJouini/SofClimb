import { useNavigate } from "@tanstack/react-router"
import {
  Briefcase,
  CloseCircle,
  ExportSquare,
  ShieldTick,
  ShieldSlash,
} from "iconsax-react"
import { useState } from "react"

import { BaseDialog } from "@/components/global/BaseDialog"
import { UserAvatar } from "@/components/global/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { useProfileFull } from "@/hooks/query/useProfile"
import { cn } from "@/lib/utils"

type Props = {
  collaboratorId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onVerifySkill: (skillId: number, currentState: boolean) => Promise<void>
}

export function VerifySkillsDialog({
  collaboratorId,
  open,
  onOpenChange,
  onVerifySkill,
}: Props) {
  const navigate = useNavigate()
  const [verifyingSkillId, setVerifyingSkillId] = useState<number | null>(null)

  const { data: profile, isLoading } = useProfileFull(collaboratorId, {
    enabled: open && !!collaboratorId,
  })

  const handleVerify = async (skillId: number, currentState: boolean) => {
    setVerifyingSkillId(skillId)
    try {
      await onVerifySkill(skillId, currentState)
    } finally {
      setVerifyingSkillId(null)
    }
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Verify Skills"
      description={
        profile
          ? `${profile.first_name} ${profile.last_name} — toggle skill verification status`
          : "Loading collaborator skills..."
      }
      className="lg:max-w-140"
      footer={
        <>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="gap-1.5"
          >
            <CloseCircle size="16" variant="Outline" color="currentColor" />
            Close
          </Button>
          <Button
            onClick={() => {
              onOpenChange(false)
              navigate({ to: `/talent-manager/profiles/${collaboratorId}` })
            }}
            className="gap-1.5"
          >
            <ExportSquare size="16" variant="Outline" color="currentColor" />
            View Full Profile
          </Button>
        </>
      }
    >
      {isLoading ? (
        <div className="flex flex-col gap-4 py-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-14 w-14 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-56" />
            </div>
          </div>
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full rounded-lg" />
            ))}
          </div>
        </div>
      ) : profile ? (
        <div className="flex flex-col gap-5 py-2">
          <div className="flex items-center gap-4">
            <UserAvatar
              imageUrl={profile.image_url}
              firstName={profile.first_name}
              lastName={profile.last_name}
              className="border-primary/10 h-14 w-14 shrink-0 border-2 shadow-sm"
            />
            <div className="min-w-0">
              <h3 className="text-foreground text-base font-bold tracking-tight">
                {profile.first_name} {profile.last_name}
              </h3>
              {profile.current_position_title && (
                <div className="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-sm">
                  <Briefcase
                    size="14"
                    variant="Outline"
                    color="currentColor"
                    className="text-primary/60 shrink-0"
                  />
                  <span className="truncate">
                    {profile.current_position_title}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="border-border/50 max-h-80 space-y-1.5 overflow-y-auto rounded-lg border p-3">
            {profile.skills.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center text-sm">
                No skills registered.
              </p>
            ) : (
              profile.skills.map((skill) => {
                const isVerifying = verifyingSkillId === skill.id
                return (
                  <div
                    key={skill.id}
                    className="bg-muted/20 hover:bg-muted/40 flex items-center justify-between rounded-md px-3 py-2 transition-colors"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="inline-flex shrink-0 items-center">
                              {skill.is_verified ? (
                                <ShieldTick
                                  size="16"
                                  variant="Bold"
                                  color="currentColor"
                                  className="text-success"
                                />
                              ) : (
                                <ShieldSlash
                                  size="16"
                                  variant="Bold"
                                  color="currentColor"
                                  className="text-muted-foreground"
                                />
                              )}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs">
                              {skill.is_verified
                                ? "Verified — counts toward match score"
                                : "Unverified — excluded from match score"}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      <span className="text-foreground truncate text-sm font-medium">
                        {skill.name}
                      </span>
                      <Badge
                        variant="outline"
                        className="bg-primary/5 border-primary/10 text-primary/70 px-1.5 py-0 text-[10px] font-bold"
                      >
                        Lvl {skill.proficiency_level}
                      </Badge>
                    </div>

                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={isVerifying}
                            className={cn(
                              "h-7 w-7 shrink-0 rounded-md transition-colors",
                              skill.is_verified
                                ? "text-success hover:bg-destructive/10 hover:text-destructive"
                                : "text-muted-foreground hover:bg-success/10 hover:text-success",
                            )}
                            onClick={() =>
                              handleVerify(skill.id, skill.is_verified)
                            }
                          >
                            <span className="sr-only">
                              {skill.is_verified
                                ? "Unverify skill"
                                : "Verify skill"}
                            </span>
                            {skill.is_verified ? (
                              <ShieldSlash
                                size="15"
                                variant="Bold"
                                color="currentColor"
                              />
                            ) : (
                              <ShieldTick
                                size="15"
                                variant="Bold"
                                color="currentColor"
                              />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="text-xs">
                            {skill.is_verified
                              ? "Click to mark as unverified"
                              : "Click to verify this skill"}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                )
              })
            )}
          </div>

          <div className="text-muted-foreground flex items-center justify-between text-xs">
            <span>
              {profile.skills.filter((s) => s.is_verified).length} verified
            </span>
            <span>
              {profile.skills.length} skill
              {profile.skills.length !== 1 ? "s" : ""} total
            </span>
          </div>
        </div>
      ) : (
        <div className="text-muted-foreground flex-center py-12 text-sm">
          Profile not found.
        </div>
      )}
    </BaseDialog>
  )
}
