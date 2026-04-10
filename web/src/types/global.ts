export type ApiResponse<T = unknown> = {
  success: boolean
  message: string
  data: T
}

export type UUID = string
export type ISODateString = string
export type ISODateTimeString = string

export type QueryKeyFactory<TId = UUID> = {
  all: readonly unknown[]
  list: (params?: unknown) => readonly unknown[]
  detail: (id: TId) => readonly unknown[]
}
