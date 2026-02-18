"use client"

import React, { useState, useMemo } from "react"
import { useAuditTrail } from "@/hooks/use-audit-trail"
import { transformApiAuditTrail } from "@/lib/api-transform"
import type { AuditEntry } from "@/lib/mock-data"
import { FactorTag } from "@/components/factor-tag"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Search,
  Download,
  ChevronDown,
  SlidersHorizontal,
  FileSearch,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { formatTimestampShort } from "@/lib/format-date"
import { toast } from "sonner"

export default function AdminAuditPage() {
  const [search, setSearch] = useState("")
  const [filterEntityType, setFilterEntityType] = useState("all")
  const [filterAction, setFilterAction] = useState("all")
  const [filterReviewer, setFilterReviewer] = useState("all")
  const [expandedRow, setExpandedRow] = useState<string | null>(null)

  // Fetch audit trail for last 90 days - memoize to prevent infinite re-fetch
  const { startDate, endDate } = useMemo(() => {
    const end = new Date()
    const start = new Date()
    start.setDate(start.getDate() - 90)
    return { startDate: start, endDate: end }
  }, [])
  const { trails: apiTrails, loading, error } = useAuditTrail({ startDate, endDate })

  // Transform API trails to frontend format
  const auditEntries: AuditEntry[] = useMemo(() => {
    return apiTrails.map(transformApiAuditTrail)
  }, [apiTrails])

  const entityTypes = useMemo(() => {
    return Array.from(new Set(auditEntries.map((e) => e.entityType)))
  }, [auditEntries])

  const actions = useMemo(() => {
    return Array.from(new Set(auditEntries.map((e) => e.action)))
  }, [auditEntries])

  const reviewers = useMemo(() => {
    return Array.from(new Set(auditEntries.map((e) => e.reviewer)))
  }, [auditEntries])

  const filtered = useMemo(() => {
    let entries = [...auditEntries]

    if (search) {
      const q = search.toLowerCase()
      entries = entries.filter(
        (e) =>
          e.entityId.toLowerCase().includes(q) ||
          e.action.toLowerCase().includes(q) ||
          e.details.toLowerCase().includes(q) ||
          e.reviewer.toLowerCase().includes(q)
      )
    }

    if (filterEntityType !== "all") {
      entries = entries.filter((e) => e.entityType === filterEntityType)
    }
    if (filterAction !== "all") {
      entries = entries.filter((e) => e.action === filterAction)
    }
    if (filterReviewer !== "all") {
      entries = entries.filter((e) => e.reviewer === filterReviewer)
    }

    return entries.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
  }, [auditEntries, search, filterEntityType, filterAction, filterReviewer])

  const handleExport = () => {
    const headers = ["ID", "Timestamp", "Entity Type", "Entity ID", "Action", "Factors", "Reviewer", "Details"]
    const rows = filtered.map((e) => [
      e.id,
      e.timestamp,
      e.entityType,
      e.entityId,
      e.action,
      e.factors.join("; "),
      e.reviewer,
      `"${e.details.replace(/"/g, '""')}"`,
    ])
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `audit-trail-${new Date().toISOString().split("T")[0]}.csv`
    link.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${filtered.length} audit entries as CSV`)
  }

  const clearFilters = () => {
    setSearch("")
    setFilterEntityType("all")
    setFilterAction("all")
    setFilterReviewer("all")
  }

  const hasActiveFilters =
    search ||
    filterEntityType !== "all" ||
    filterAction !== "all" ||
    filterReviewer !== "all"

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Audit Trail
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Search and review all system activity and decisions.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="mr-2 h-3.5 w-3.5" />
          Export
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search entries..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Select
                value={filterEntityType}
                onValueChange={setFilterEntityType}
              >
                <SelectTrigger className="h-9 w-[140px]">
                  <SelectValue placeholder="Entity Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Entities</SelectItem>
                  {entityTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterAction} onValueChange={setFilterAction}>
                <SelectTrigger className="h-9 w-[160px]">
                  <SelectValue placeholder="Action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  {actions.map((action) => (
                    <SelectItem key={action} value={action}>
                      {action}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={filterReviewer}
                onValueChange={setFilterReviewer}
              >
                <SelectTrigger className="h-9 w-[180px]">
                  <SelectValue placeholder="Reviewer" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Reviewers</SelectItem>
                  {reviewers.map((reviewer) => (
                    <SelectItem key={reviewer} value={reviewer}>
                      {reviewer}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9"
                  onClick={clearFilters}
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-sm text-muted-foreground">Loading audit trail...</span>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-16">
              <p className="text-sm font-medium text-destructive">{error}</p>
            </div>
          ) : filtered.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[180px]">Timestamp</TableHead>
                  <TableHead className="w-[100px]">Entity</TableHead>
                  <TableHead className="w-[120px]">Entity ID</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead className="hidden lg:table-cell">
                    Factors
                  </TableHead>
                  <TableHead className="w-[160px]">Reviewer</TableHead>
                  <TableHead className="w-[40px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((entry) => (
                  <React.Fragment key={entry.id}>
                    <TableRow
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() =>
                        setExpandedRow(expandedRow === entry.id ? null : entry.id)
                      }
                    >
                      <TableCell className="text-xs text-muted-foreground">
                        {formatTimestampShort(entry.timestamp)}
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center rounded bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
                          {entry.entityType}
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {entry.entityId}
                      </TableCell>
                      <TableCell className="text-sm font-medium">
                        {entry.action}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {entry.factors.slice(0, 2).map((f) => (
                            <FactorTag key={f} label={f} />
                          ))}
                          {entry.factors.length > 2 && (
                            <span className="text-xs text-muted-foreground">
                              +{entry.factors.length - 2}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {entry.reviewer}
                      </TableCell>
                      <TableCell>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 text-muted-foreground transition-transform",
                            expandedRow === entry.id && "rotate-180"
                          )}
                        />
                      </TableCell>
                    </TableRow>
                    {expandedRow === entry.id && (
                      <TableRow className="bg-muted/30">
                        <TableCell colSpan={7}>
                          <div className="space-y-3 py-2">
                            <p className="text-sm leading-relaxed text-muted-foreground">
                              {entry.details}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {entry.factors.map((f) => (
                                <FactorTag key={f} label={f} />
                              ))}
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center py-16">
              <FileSearch className="mb-3 h-8 w-8 text-muted-foreground" />
              <p className="text-sm font-medium text-muted-foreground">
                No audit entries match your search.
              </p>
              <Button variant="link" size="sm" onClick={clearFilters}>
                Clear all filters
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
