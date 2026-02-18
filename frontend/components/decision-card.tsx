"use client"

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/status-badge"
import { ArrowRight, Calendar } from "lucide-react"
import type { Decision } from "@/lib/mock-data"

interface DecisionCardProps {
  decision: Decision
}

export function DecisionCard({ decision }: DecisionCardProps) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-foreground">
                {decision.type}
              </span>
              <StatusBadge status={decision.result} />
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {decision.explanation}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <time dateTime={decision.date}>
                {(() => {
                  const [year, month, day] = decision.date.split("-").map(Number)
                  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"]
                  return `${months[month - 1]} ${day}, ${year}`
                })()}
              </time>
              <span className="mx-1 text-border">|</span>
              <span>{decision.id}</span>
            </div>
          </div>
          <Link href={`/decisions/${decision.id}`}>
            <Button variant="outline" size="sm" className="shrink-0">
              View Details
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
