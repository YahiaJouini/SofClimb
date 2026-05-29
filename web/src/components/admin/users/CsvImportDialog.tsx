import { useState, useCallback } from "react"
import { DocumentUpload, CloseCircle } from "iconsax-react"
import { AlertCircle, FileText } from "lucide-react"

import { BaseDialog } from "@/components/global/BaseDialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Loader from "@/components/svg/Loader"

import { useBatchCreateUsers } from "@/hooks/mutations/admin/useAdminUserMutations"
import type { AdminUserBatchRow } from "@/types/admin/user"
import toast from "react-hot-toast"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

type ParseResult = {
  rows: AdminUserBatchRow[]
  errors: string[]
}

const EXPECTED_HEADERS = ["email", "role", "department", "job_position"]

function parseCsv(text: string): ParseResult {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)

  if (lines.length < 2) {
    return { rows: [], errors: ["CSV must have a header row and at least one data row."] }
  }

  const headers = lines[0].toLowerCase().split(",").map((h) => h.trim())
  const missing = EXPECTED_HEADERS.filter((h) => !headers.includes(h))

  if (missing.length > 0) {
    return { rows: [], errors: [`Missing required columns: ${missing.join(", ")}`] }
  }

  const emailIdx = headers.indexOf("email")
  const roleIdx = headers.indexOf("role")
  const deptIdx = headers.indexOf("department")
  const posIdx = headers.indexOf("job_position")

  const rows: AdminUserBatchRow[] = []
  const errors: string[] = []
  const validRoles = new Set(["ADMIN", "TALENT_MANAGER", "COLLABORATOR"])

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim())
    const email = cols[emailIdx] ?? ""
    const role = (cols[roleIdx] ?? "").toUpperCase()
    const department = cols[deptIdx] ?? ""
    const job_position = cols[posIdx] ?? ""

    if (!email) {
      errors.push(`Row ${i}: Missing email.`)
      continue
    }

    if (!validRoles.has(role)) {
      errors.push(`Row ${i}: Invalid role '${cols[roleIdx]}'. Must be ADMIN, TALENT_MANAGER, or COLLABORATOR.`)
      continue
    }

    rows.push({
      email,
      role: role as AdminUserBatchRow["role"],
      department,
      job_position,
    })
  }

  return { rows, errors }
}

export function CsvImportDialog({ open, onOpenChange }: Props) {
  const [parseResult, setParseResult] = useState<ParseResult | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const { mutateAsync, isPending } = useBatchCreateUsers()

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      setFileName(file.name)
      const reader = new FileReader()
      reader.onload = (ev) => {
        const text = ev.target?.result as string
        setParseResult(parseCsv(text))
      }
      reader.readAsText(file)
    },
    [],
  )

  const handleSubmit = async () => {
    if (!parseResult || parseResult.rows.length === 0) return

    try {
      await mutateAsync({ users: parseResult.rows })
      toast.success(`${parseResult.rows.length} users imported successfully`)
      resetState()
      onOpenChange(false)
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Batch import failed"
      toast.error(message)
    }
  }

  const resetState = () => {
    setParseResult(null)
    setFileName(null)
  }

  const hasErrors = (parseResult?.errors.length ?? 0) > 0
  const hasRows = (parseResult?.rows.length ?? 0) > 0

  return (
    <BaseDialog
      open={open}
      onOpenChange={(v) => {
        if (!v) resetState()
        onOpenChange(v)
      }}
      title="Batch Import Users"
      description="Upload a CSV file to provision multiple users at once. The entire batch is atomic — any invalid row rejects the whole file."
      footer={
        <div className="flex w-full items-center justify-between px-6 py-3">
          <p className="text-muted-foreground text-xs">
            {hasRows
              ? `${parseResult!.rows.length} valid rows ready`
              : "No file selected"}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => {
                resetState()
                onOpenChange(false)
              }}
              disabled={isPending}
            >
              <CloseCircle variant="Outline" color="currentColor" />
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isPending || !hasRows || hasErrors}
            >
              {isPending ? (
                <Loader />
              ) : (
                <>
                  <DocumentUpload variant="Outline" color="currentColor" />
                  <span className="font-semibold">Import Users</span>
                </>
              )}
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Upload area */}
        <label
          htmlFor="csv-file-input"
          className="border-border hover:border-primary/50 hover:bg-primary/5 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 transition-colors"
        >
          <div className="bg-primary/10 text-primary flex h-12 w-12 items-center justify-center rounded-full">
            <DocumentUpload size="24" variant="Outline" color="currentColor" />
          </div>
          <div className="text-center">
            <p className="text-foreground text-sm font-medium">
              {fileName ?? "Click to upload CSV"}
            </p>
            <p className="text-muted-foreground mt-0.5 text-xs">
              Required columns: email, role, department, job_position
            </p>
          </div>
          <input
            id="csv-file-input"
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>

        {/* Parse errors */}
        {hasErrors && (
          <div className="bg-destructive/5 border-destructive/20 rounded-lg border p-4">
            <div className="mb-2 flex items-center gap-2">
              <AlertCircle className="text-destructive h-4 w-4" />
              <span className="text-destructive text-sm font-medium">
                Validation Errors
              </span>
            </div>
            <ul className="text-destructive/80 space-y-1 text-xs">
              {parseResult!.errors.map((err, i) => (
                <li key={i}>• {err}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Preview table */}
        {hasRows && !hasErrors && (
          <div className="max-h-60 overflow-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 sticky top-0">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Email</th>
                  <th className="px-3 py-2 text-left font-medium">Role</th>
                  <th className="px-3 py-2 text-left font-medium">
                    Department
                  </th>
                  <th className="px-3 py-2 text-left font-medium">Position</th>
                </tr>
              </thead>
              <tbody>
                {parseResult!.rows.map((row, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-3 py-2">{row.email}</td>
                    <td className="px-3 py-2">
                      <Badge variant="outline" className="text-xs">
                        {row.role}
                      </Badge>
                    </td>
                    <td className="text-muted-foreground px-3 py-2">
                      {row.department || "—"}
                    </td>
                    <td className="text-muted-foreground px-3 py-2">
                      {row.job_position || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Empty file hint */}
        {!parseResult && (
          <div className="flex items-center gap-3 rounded-lg border p-4">
            <FileText className="text-muted-foreground h-5 w-5 shrink-0" />
            <div>
              <p className="text-foreground text-sm font-medium">
                CSV Format
              </p>
              <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                email,role,department,job_position
                <br />
                john@sofrecom.com,COLLABORATOR,Engineering,Software Engineer
              </p>
            </div>
          </div>
        )}
      </div>
    </BaseDialog>
  )
}
