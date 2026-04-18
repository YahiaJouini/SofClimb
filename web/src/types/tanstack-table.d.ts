import "@tanstack/react-table"
import { RowData } from "@tanstack/react-table"
import { SystemRole } from "./user"
import type { BaseTableMeta } from "./global"

declare module "@tanstack/react-table" {
  interface TableMeta<TData extends RowData> extends BaseTableMeta<TData> { }
}
