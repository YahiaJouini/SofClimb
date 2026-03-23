import { cn } from "@/lib/utils"
import Loader from "../svg/Loader"
import { Button } from "../ui/button"

type Props = {
  loading: boolean
  disabled?: boolean
  text?: string
  type?: "submit" | "button"
  onClick?: () => void
  className?: string
}
const SubmitButton = ({
  disabled,
  loading,
  text = "Continuer",
  type = "submit",
  onClick,
  className,
}: Props) => {
  return (
    <Button
      type={type}
      className={cn(
        "flex-center bg-theme z-10 w-full rounded-md py-2.5 font-semibold text-white transition-all",
        className,
      )}
      disabled={disabled || loading}
      onClick={onClick ? onClick : undefined}
    >
      {loading ? <Loader /> : text}
    </Button>
  )
}

export default SubmitButton
