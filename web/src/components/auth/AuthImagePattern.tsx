const AuthImagePattern = ({
  title,
  subtitle,
}: {
  title: string
  subtitle?: string
}) => {
  return (
    <div className="bg-sidebar hidden items-center justify-center md:flex">
      <div className="max-w-sm text-center 2xl:max-w-md">
        <div className="mb-8 grid grid-cols-3 gap-3">
          {[...Array(9)].map((_, i) => (
            <div
              key={i}
              className={`bg-primary/40 aspect-square rounded-2xl ${
                i % 2 === 0 ? "animate-pulse" : ""
              }`}
            />
          ))}
        </div>
        <h2 className="mb-4 text-2xl font-bold text-foreground">{title}</h2>
        <p className="text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  )
}

export default AuthImagePattern
