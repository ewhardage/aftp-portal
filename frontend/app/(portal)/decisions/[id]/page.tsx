"use client"

import { use } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { useDecision } from "@/hooks/use-decision"
import { StatusBadge } from "@/components/status-badge"
import { FactorTag } from "@/components/factor-tag"
import { GuidanceCard } from "@/components/guidance-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  HelpCircle,
  Scale,
  User,
  Calendar,
  ChevronRight,
  Loader2,
} from "lucide-react"

export default function DecisionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const { decision, loading, error } = useDecision(id)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="ml-2 text-sm text-muted-foreground">Loading decision...</span>
      </div>
    )
  }

  if (error || !decision) {
    notFound()
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Decision {decision.id}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Decision Result Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                <time dateTime={decision.date}>
                  {(() => {
                    const [year, month, day] = decision.date.split("-").map(Number)
                    const months = ["January","February","March","April","May","June","July","August","September","October","November","December"]
                    return `${months[month - 1]} ${day}, ${year}`
                  })()}
                </time>
                <span className="text-border">|</span>
                <span>{decision.id}</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                {decision.type}
              </h1>
            </div>
            <StatusBadge status={decision.result} className="text-sm px-4 py-1.5" />
          </div>
        </CardContent>
      </Card>

      {/* General Explanation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <HelpCircle className="h-4 w-4 text-primary" />
            General Explanation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {decision.detailedExplanation}
          </p>
        </CardContent>
      </Card>

      {/* Factors Considered */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Scale className="h-4 w-4 text-primary" />
            Factors Considered
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {decision.factors.map((factor, index) => (
              <FactorTag
                key={`${factor}-${index}`}
                label={factor}
                variant={index < decision.primaryFactors ? "primary" : "default"}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Profile Category */}
      <Card className="border-primary/20 bg-primary/[0.03]">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Your Profile Category
              </p>
              <p className="mt-0.5 text-lg font-bold text-foreground">
                {decision.profileCategory}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {decision.profileCategoryDescription}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Guidance */}
      <GuidanceCard
        title="What This Means For You"
        message={decision.guidanceMessage}
        variant="prominent"
      />

      {/* Action Buttons */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Link href={`/decisions/${decision.id}/question`}>
          <Button variant="outline" className="w-full sm:w-auto">
            <HelpCircle className="mr-2 h-4 w-4" />
            Question This Decision
          </Button>
        </Link>
        <Link href={`/decisions/${decision.id}/appeal`}>
          <Button className="w-full sm:w-auto">
            <Scale className="mr-2 h-4 w-4" />
            Appeal This Decision
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  )
}
