import { motion } from "motion/react"

type Props = {
  allocated: number
  total: number
  size?: number
  strokeWidth?: number
}

export function CapacityRing({
  allocated,
  total,
  size = 160,
  strokeWidth = 14,
}: Props) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const percentage = total > 0 ? Math.min((allocated / total) * 100, 100) : 0
  const dashOffset = circumference - (percentage / 100) * circumference
  const available = Math.max(0, total - allocated)
  const isOverAllocated = allocated > total

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
        >
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="hsl(var(--muted))"
            strokeWidth={strokeWidth}
            className="opacity-60"
          />
          {/* Allocated arc */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={
              isOverAllocated
                ? "hsl(var(--destructive))"
                : "hsl(var(--primary))"
            }
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-foreground text-2xl font-bold tabular-nums leading-none">
            {allocated}
          </span>
          <span className="text-muted-foreground text-xs font-medium">
            / {total}h
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <div
            className="h-2.5 w-2.5 rounded-full"
            style={{
              backgroundColor: isOverAllocated
                ? "hsl(var(--destructive))"
                : "hsl(var(--primary))",
            }}
          />
          <span className="text-muted-foreground font-medium">
            Allocated ({allocated}h)
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="bg-muted h-2.5 w-2.5 rounded-full" />
          <span className="text-muted-foreground font-medium">
            Available ({available}h)
          </span>
        </div>
      </div>
    </div>
  )
}
