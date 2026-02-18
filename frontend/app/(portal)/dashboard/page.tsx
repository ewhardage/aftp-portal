"use client"

import { useState, useMemo } from "react"
import type { DecisionStatus } from "@/lib/mock-data"

const USER_ID = "USR-2847"
const USER_NAME = "Alex Johnson"
import { DecisionCard } from "@/components/decision-card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SlidersHorizontal } from "lucide-react"
import { useDecisions } from "@/hooks/use-decisions"

type SortOption = "date-desc" | "date-asc"
type FilterStatus = "all" | DecisionStatus
type FilterType = "all" | string

export default function DashboardPage() {
  const [sortBy, setSortBy] = useState<SortOption>("date-desc")
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all")
  const [filterType, setFilterType] = useState<FilterType>("all")

  // Fetch decisions from API
  const { decisions: apiDecisions, loading, error } = useDecisions(USER_ID)

  const decisionTypes = useMemo(() => {
    const types = new Set(apiDecisions.map((d) => d.type))
    return Array.from(types)
  }, [apiDecisions])

  const filteredDecisions = useMemo(() => {
    let decisions = [...apiDecisions]

    if (filterStatus !== "all") {
      decisions = decisions.filter((d) => d.result === filterStatus)
    }
    if (filterType !== "all") {
      decisions = decisions.filter((d) => d.type === filterType)
    }

    decisions.sort((a, b) => {
      const dateA = new Date(a.date).getTime()
      const dateB = new Date(b.date).getTime()
      return sortBy === "date-desc" ? dateB - dateA : dateA - dateB
    })

    return decisions
  }, [apiDecisions, sortBy, filterStatus, filterType])

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Welcome back, {USER_NAME}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review your recent automated decisions and take action if needed.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <SlidersHorizontal className="h-4 w-4" />
          <span className="font-medium">Filters</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select
            value={filterStatus}
            onValueChange={(v) => setFilterStatus(v as FilterStatus)}
          >
            <SelectTrigger className="h-9 w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Granted">Granted</SelectItem>
              <SelectItem value="Denied">Denied</SelectItem>
              <SelectItem value="Prioritized">Prioritized</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filterType}
            onValueChange={(v) => setFilterType(v as FilterType)}
          >
            <SelectTrigger className="h-9 w-[180px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {decisionTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={sortBy}
            onValueChange={(v) => setSortBy(v as SortOption)}
          >
            <SelectTrigger className="h-9 w-[150px]">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date-desc">Newest First</SelectItem>
              <SelectItem value="date-asc">Oldest First</SelectItem>
            </SelectContent>
          </Select>

          {(filterStatus !== "all" || filterType !== "all") && (
            <Button
              variant="ghost"
              size="sm"
              className="h-9"
              onClick={() => {
                setFilterStatus("all")
                setFilterType("all")
              }}
            >
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {/* Decision List */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
            <p className="text-sm font-medium text-muted-foreground">
              Loading decisions...
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
            <p className="text-sm font-medium text-destructive">
              Error: {error}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Make sure the API is running at http://localhost:5002
            </p>
          </div>
        ) : filteredDecisions.length > 0 ? (
          filteredDecisions.map((decision) => (
            <DecisionCard key={decision.id} decision={decision} />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
            <p className="text-sm font-medium text-muted-foreground">
              No decisions match your current filters.
            </p>
            <Button
              variant="link"
              size="sm"
              onClick={() => {
                setFilterStatus("all")
                setFilterType("all")
              }}
            >
              Clear all filters
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
