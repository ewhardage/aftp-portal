import { FactorTag } from "@/components/factor-tag"
import { formatTimestamp } from "@/lib/format-date"
import type { AuditEntry } from "@/lib/mock-data"

interface AuditTrailEntryProps {
  entry: AuditEntry
}

export function AuditTrailEntry({ entry }: AuditTrailEntryProps) {
  return (
    <div className="space-y-3 rounded-lg border bg-card p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="rounded bg-muted px-2 py-0.5 font-mono text-xs text-foreground">
              {entry.entityId}
            </span>
            <span className="text-xs font-medium text-foreground">
              {entry.action}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {entry.entityType} &middot; {entry.reviewer}
          </p>
        </div>
        <time
          dateTime={entry.timestamp}
          className="shrink-0 text-xs text-muted-foreground"
        >
          {formatTimestamp(entry.timestamp)}
        </time>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {entry.details}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {entry.factors.map((factor) => (
          <FactorTag key={factor} label={factor} />
        ))}
      </div>
    </div>
  )
}
