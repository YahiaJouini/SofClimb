import { motion, AnimatePresence } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export type SkillItem = {
  skill_id: string | number
  skill_name: string
  proficiency_granted?: number
}

type Props = {
  skills: SkillItem[]
  maxVisible?: number
  maxLength?: number
}

export function SkillPillList({ skills, maxVisible = 2, maxLength = 20 }: Props) {
  if (!skills || skills.length === 0) {
    return <span className="text-muted-foreground text-xs">No skills</span>
  }

  const visibleSkills = skills.slice(0, maxVisible)
  const hiddenSkills = skills.slice(maxVisible)

  const truncate = (str: string, len: number) =>
    str.length > len ? `${str.substring(0, len)}...` : str

  return (
    <div className="flex flex-wrap gap-1 items-center">
      {visibleSkills.map((s) => (
        <Badge key={s.skill_id} variant="outline" className="text-xs max-w-[200px]">
          <span className="truncate" title={s.skill_name}>
            {truncate(s.skill_name, maxLength)}
          </span>
          {s.proficiency_granted !== undefined && (
            <span className="text-primary ml-1 font-semibold shrink-0">
              Lv.{s.proficiency_granted}
            </span>
          )}
        </Badge>
      ))}

      {hiddenSkills.length > 0 && (
        <TooltipProvider delayDuration={150}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge variant="outline" className="text-xs cursor-help">
                +{hiddenSkills.length} more
              </Badge>
            </TooltipTrigger>
            <TooltipContent
              side="bottom"
              align="start"
              className="p-0 border-border bg-popover/60 backdrop-blur-md shadow-xl"
            >
              <AnimatePresence>
                <motion.div
                  initial={{ opacity: 0, y: -5, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -5, scale: 0.95 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="flex max-h-48 w-64 flex-col gap-1.5 overflow-y-auto p-3"
                >
                  <span className="text-muted-foreground mb-1 text-xs font-semibold uppercase tracking-wider">
                    Additional Skills
                  </span>
                  {hiddenSkills.map((s) => (
                    <div
                      key={s.skill_id}
                      className="flex items-center justify-between gap-2 border-b border-border/50 pb-1.5 last:border-0 last:pb-0"
                    >
                      <span className="text-foreground text-sm font-medium line-clamp-1">
                        {s.skill_name}
                      </span>
                      {s.proficiency_granted !== undefined && (
                        <Badge variant="secondary" className="text-[10px] h-5 px-1.5 shrink-0">
                          Lv.{s.proficiency_granted}
                        </Badge>
                      )}
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </div>
  )
}
