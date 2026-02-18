import { cn } from "@/lib/utils"

interface FactorTagProps {
  label: string
  variant?: "default" | "primary"
  className?: string
}

export function FactorTag({ label, variant = "default", className }: FactorTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium",
        variant === "primary"
          ? "bg-primary/15 text-primary ring-1 ring-primary/25"
          : "bg-accent text-accent-foreground",
        className
      )}
    >
      {label}
    </span>
  )
}
