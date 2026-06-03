type Props = {
  title: string
  subtitle?: string
  align?: "center" | "left"
  icon?: React.ReactNode
}
export default function Header({
  title,
  subtitle,
  align = "center",
  icon,
}: Props) {
  return (
    <div className={`mb-6 ${align === "left" ? "text-left" : "text-center"}`}>
      <div
        className={`flex gap-4 ${align === "left" ? "items-start" : "flex-col items-center"}`}
      >
        {icon && (
          <div className="bg-primary/10 text-primary mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-xl">
            {icon}
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <h1 className="text-foreground text-3xl leading-tight font-bold tracking-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-muted-foreground max-w-lg text-[0.9rem] leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
