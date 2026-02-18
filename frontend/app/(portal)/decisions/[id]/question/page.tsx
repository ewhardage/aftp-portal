"use client"

import { use } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { useDecision } from "@/hooks/use-decision"
import { factorDescriptions } from "@/lib/mock-data"
import { FactorTag } from "@/components/factor-tag"
import { Loader2 } from "lucide-react"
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Scale,
  User,
  Info,
  ChevronDown,
  ArrowLeft,
  ChevronRight,
} from "lucide-react"
import { useState } from "react"

function FactorCard({
  name,
  description,
  influence,
  isPrimary = false,
}: {
  name: string
  description: string
  influence: string
  isPrimary?: boolean
}) {
  const [open, setOpen] = useState(false)

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card className="transition-shadow hover:shadow-sm">
        <CollapsibleTrigger className="w-full text-left">
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <FactorTag label={name} variant={isPrimary ? "primary" : "default"} />
              {isPrimary && (
                <span className="text-xs text-primary font-medium">Key Factor</span>
              )}
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
                open ? "rotate-180" : ""
              }`}
            />
          </CardContent>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="border-t px-4 pb-4 pt-3">
            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  What This Means
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground">
                  {description}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  How It Influences Decisions
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground">
                  {influence}
                </p>
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

export default function QuestionDetailPage({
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
            <BreadcrumbLink href={`/decisions/${decision.id}`}>
              Decision {decision.id}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Understanding This Decision</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Understanding Your Decision
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Here is a more detailed look at how your{" "}
          <span className="font-medium text-foreground">{decision.type}</span>{" "}
          decision was made and what each factor means.
        </p>
      </div>

      {/* Detailed Explanation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Info className="h-4 w-4 text-primary" />
            Detailed Explanation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {decision.detailedExplanation}
          </p>
        </CardContent>
      </Card>

      {/* Factors - Expandable Cards */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">
          Factors Considered
        </h2>
        <p className="text-sm text-muted-foreground">
          Click on each factor to learn more about what it means and how it
          generally influences decisions.
        </p>
        <div className="space-y-2">
          {decision.factors.map((factor, index) => {
            const info = factorDescriptions[factor]
            const isPrimary = index < decision.primaryFactors
            return (
              <FactorCard
                key={`${factor}-${index}`}
                name={factor}
                isPrimary={isPrimary}
                description={
                  info?.description ??
                  "This factor is considered as part of the overall decision process."
                }
                influence={
                  info?.influence ??
                  "This factor contributes to the overall assessment of your request."
                }
              />
            )
          })}
        </div>
      </div>

      {/* Profile Category Explanation */}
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

      {/* How Decisions Are Made */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Scale className="h-4 w-4 text-primary" />
            How Decisions Are Made
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Our automated decision system evaluates multiple factors
            simultaneously to reach a determination. No single factor alone
            determines the outcome. The system looks at the overall picture of
            your account profile and activity.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Decisions are regularly reviewed and updated as your profile evolves.
            A decision made today may change in the future as your engagement
            patterns and account characteristics develop.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            All decisions are logged in our audit trail and are subject to human
            review upon appeal.
          </p>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href={`/decisions/${decision.id}`}>
          <Button variant="ghost" className="text-muted-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Decision
          </Button>
        </Link>
        <Link href={`/decisions/${decision.id}/appeal`}>
          <Button className="w-full sm:w-auto">
            <Scale className="mr-2 h-4 w-4" />
            Still have concerns? Appeal this decision
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  )
}
