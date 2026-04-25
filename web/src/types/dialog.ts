export type CreateMode<T> = {
  mode: "create"
  onCreate: (data: T) => Promise<unknown>
  onUpdate?: never
  defaultValues?: undefined
}

export type UpdateMode<T, TDefault = T> = {
  mode: "update"
  onUpdate: (data: T) => Promise<unknown>
  onCreate?: never
  defaultValues: TDefault
}

export type BaseDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export type DialogModeProps<T, TUpdate = T, TDefault = TUpdate> =
  | CreateMode<T>
  | UpdateMode<TUpdate, TDefault>

export type ActionDialogProps<T, TUpdate, TDefault = TUpdate> = DialogModeProps<
  T,
  TUpdate,
  TDefault
> &
  BaseDialogProps
