import { cn } from "@/lib/utils"
import { Lightbulb } from "lucide-react"

interface GuidanceCardProps {
  title?: string
  message: string
  variant?: "default" | "prominent"
  children?: React.ReactNode
  className?: string
}

export function GuidanceCard({
  title = "Guidance",
  message,
  variant = "default",
  children,
  className,
}: GuidanceCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border p-5",
        variant === "prominent"
          ? "border-primary/30 bg-primary/5"
          : "border-border bg-card",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
            variant === "prominent"
              ? "bg-primary/10 text-primary"
              : "bg-muted text-muted-foreground"
          )}
        >
          <Lightbulb className="h-4 w-4" />
        </div>
        <div className="flex-1">
          <h4
            className={cn(
              "text-sm font-semibold",
              variant === "prominent" ? "text-primary" : "text-foreground"
            )}
          >
            {title}
          </h4>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {message}
          </p>
          {children && <div className="mt-4">{children}</div>}
        </div>
      </div>
    </div>
  )
}
