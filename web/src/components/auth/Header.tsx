type Props = {
  title: string
  subtitle?: string
  align?: "center" | "left"
  icon?: React.ReactNode
}
export default function Header({ title, subtitle, align = "center", icon }: Props) {
  return (
    <div className={`mb-8 ${align === "left" ? "text-left" : "text-center"}`}>
      <div className={`flex gap-4 ${align === "left" ? "items-start" : "flex-col items-center"}`}>
        {icon && (
          <div className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl mt-0.5">
            {icon}
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-foreground leading-tight">{title}</h1>
          {subtitle && (
            <p className="text-muted-foreground text-[0.9rem] leading-relaxed max-w-lg">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

