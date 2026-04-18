import type { Table } from "@tanstack/react-table"

export function getTableMeta<T>(table: Table<T>) {
  if (!table.options.meta) {
    throw new Error("Table meta is missing, pass it to useReactTable?")
  }
  return table.options.meta
}
