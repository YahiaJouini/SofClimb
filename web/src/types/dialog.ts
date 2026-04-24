export type DialogModeProps<T, TUpdate = T> =
  | {
      mode: "create"
      onCreate: (data: T) => Promise<any>
      onUpdate?: never
      defaultValues?: undefined
    }
  | {
      mode: "update"
      onUpdate: (data: TUpdate) => Promise<any>
      onCreate?: never
      defaultValues: Partial<TUpdate>
    }

export type BaseDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}
