/**
 * Global type for dialog modes (Create vs Update).
 * Enforces strict typing for callbacks and default values based on the mode.
 */
export type DialogModeProps<T, TUpdate = T> = 
  | {
      mode: "create"
      onCreate: (data: T) => Promise<void>
      onUpdate?: never
      defaultValues?: undefined
    }
  | {
      mode: "update"
      onUpdate: (data: TUpdate) => Promise<void>
      onCreate?: never
      defaultValues: Partial<TUpdate>
    }

export type BaseDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}
