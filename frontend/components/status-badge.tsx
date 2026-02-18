import { cn } from "@/lib/utils"

type StatusVariant =
  | "Granted"
  | "Denied"
  | "Prioritized"
  | "Pending"
  | "Under Review"
  | "Approved"
  | "Submitted"

const variantStyles: Record<StatusVariant, string> = {
  Granted: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Denied: "bg-red-100 text-red-800 border-red-200",
  Prioritized: "bg-sky-100 text-sky-800 border-sky-200",
  Pending: "bg-amber-100 text-amber-800 border-amber-200",
  "Under Review": "bg-amber-100 text-amber-800 border-amber-200",
  Submitted: "bg-sky-100 text-sky-800 border-sky-200",
}

interface StatusBadgeProps {
  status: StatusVariant
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
        variantStyles[status],
        className
      )}
    >
      {status}
    </span>
  )
}
