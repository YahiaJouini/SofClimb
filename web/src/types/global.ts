import type { SystemRole } from "./user"

export type ApiResponse<T = unknown> = {
  success: boolean
  message: string
  data: T
}

export type Paginated<T> = {
  items: T[]
  total: number
  page: number
  size: number
  pages: number
}

export type PaginationParams = {
  page?: number
  size?: number
}

export type UUID = string
export type ISODateString = string
export type ISODateTimeString = string

export type QueryKeyFactory<TId = UUID> = {
  all: readonly unknown[]
  list: (params?: unknown) => readonly unknown[]
  detail: (id: TId) => readonly unknown[]
}

export interface BaseTableMeta<TData> {
  userRole?: SystemRole
  onEdit?: (item: TData) => void
  onDelete?: (id: number) => Promise<void> | void
  onDeleteMany?: (ids: number[]) => Promise<void> | void
}
