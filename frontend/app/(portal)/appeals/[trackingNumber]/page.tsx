"use client"

import { use } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { useAppeal } from "@/hooks/use-appeal"
import { useDecision } from "@/hooks/use-decision"
import { StatusBadge } from "@/components/status-badge"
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
  CheckCircle2,
  Clock,
  FileSearch,
  ArrowLeft,
  Heart,
  ArrowRight,
  RefreshCcw,
  MessageSquare,
  ExternalLink,
  Sparkles,
  Loader2,
} from "lucide-react"
import { formatDateLong } from "@/lib/format-date"
import { cn } from "@/lib/utils"

function StatusTimeline({ status }: { status: string }) {
  const steps = [
    { label: "Submitted", icon: FileSearch },
    { label: "Under Review", icon: Clock },
    { label: "Resolved", icon: CheckCircle2 },
  ]

  const currentIndex =
    status === "Submitted" ? 0 : status === "Under Review" ? 1 : 2

  return (
    <div className="flex items-center justify-between">
      {steps.map((step, index) => (
        <div key={step.label} className="flex flex-1 items-center">
          <div className="flex flex-col items-center gap-1.5">
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
                index <= currentIndex
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              )}
            >
              <step.icon className="h-4 w-4" />
            </div>
            <span
              className={cn(
                "text-xs font-medium",
                index <= currentIndex
                  ? "text-foreground"
                  : "text-muted-foreground"
              )}
            >
              {step.label}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div
              className={cn(
                "mx-2 h-px flex-1",
                index < currentIndex ? "bg-primary" : "bg-border"
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}

export default function AppealStatusPage({
  params,
}: {
  params: Promise<{ trackingNumber: string }>
}) {
  const { trackingNumber } = use(params)
  const { appeal, loading: appealLoading, error: appealError } = useAppeal(trackingNumber)
  const { decision, loading: decisionLoading } = useDecision(appeal?.decisionId || '')

  if (appealLoading || decisionLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="ml-2 text-sm text-muted-foreground">Loading appeal...</span>
      </div>
    )
  }

  if (appealError || !appeal) {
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
            <BreadcrumbPage>Appeal {appeal.trackingNumber}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Tracking Number</span>
            <span className="font-mono font-semibold text-foreground">
              {appeal.trackingNumber}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            Appeal for {appeal.decisionType}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Submitted on{" "}
            {formatDateLong(appeal.dateSubmitted)}
          </p>
        </div>
        <StatusBadge
          status={appeal.status}
          className="text-sm px-4 py-1.5"
        />
      </div>

      {/* Timeline */}
      <Card>
        <CardContent className="p-6">
          <StatusTimeline status={appeal.status} />
        </CardContent>
      </Card>

      {/* Pending State */}
      {(appeal.status === "Submitted" || appeal.status === "Under Review") && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  {appeal.status === "Submitted"
                    ? "Waiting for Assignment"
                    : "Currently Under Review"}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {appeal.status === "Submitted"
                    ? "Your appeal is in queue and will be assigned to a reviewer within 24 hours. Most appeals are resolved within 5 business days."
                    : "A reviewer is currently examining your appeal. You will be notified as soon as a decision is reached."}
                </p>
                <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Estimated resolution: 3-5 business days</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Approved State */}
      {appeal.status === "Approved" && (
        <Card className="border-emerald-200 bg-emerald-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-emerald-800">
                  Appeal Approved
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-emerald-700">
                  Your appeal has been reviewed and approved. The original
                  decision has been updated.
                </p>
                {appeal.whatChanged && (
                  <div className="mt-3 rounded-md bg-emerald-100/50 p-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                      What Changed
                    </p>
                    <p className="mt-1 text-sm text-emerald-800">
                      {appeal.whatChanged}
                    </p>
                  </div>
                )}
                {appeal.resolvedDate && (
                  <p className="mt-3 text-xs text-emerald-600">
                    Resolved on{" "}
                    {formatDateLong(appeal.resolvedDate!)}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Denied State */}
      {appeal.status === "Denied" && (
        <>
          {/* Acknowledgment Banner */}
          <Card className="border-primary/20 bg-primary/[0.03]">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Heart className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    We Heard You
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    We carefully considered your appeal and appreciate you taking
                    the time to share your perspective. Every appeal goes through
                    a thorough human review process.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Decision Explanation */}
          {appeal.reviewerNotes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Review Explanation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {appeal.reviewerNotes}
                </p>
                {appeal.resolvedDate && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Reviewed on{" "}
                    {formatDateLong(appeal.resolvedDate!)}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* PROMINENT What You Can Do Section */}
          <Card className="border-2 border-primary bg-primary/[0.04] shadow-lg">
            <CardContent className="p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">
                    What You Can Do
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    There are several steps you can take from here
                  </p>
                </div>
              </div>

              <ol className="mt-6 space-y-4">
                <li className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    1
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Build Your Engagement
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                      Continue using the platform regularly. Increased
                      engagement is one of the strongest factors in future
                      decisions.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    2
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Complete Your Profile
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                      Make sure your account profile is complete and up to date.
                      Account characteristics play an important role in
                      eligibility.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    3
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Explore Platform Features
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                      Diversifying your activity across different features can
                      positively influence your activity patterns score.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    4
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Try Again Later
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                      Decisions are re-evaluated as your profile evolves. You
                      can reapply or submit a new appeal in the future.
                    </p>
                  </div>
                </li>
              </ol>
            </CardContent>
          </Card>

          {/* Path Forward */}
          <GuidanceCard
            title="Path Forward"
            message="This decision isn't final - you can reapply or appeal again in the future. As your account profile develops and your engagement grows, future decisions may have different outcomes. We encourage you to keep building your presence on the platform."
            variant="prominent"
          />

          {/* Re-Appeal Action */}
          {decision && (
            <Card className="border-primary/30 bg-primary/[0.04]">
              <CardContent className="p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <RefreshCcw className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        Ready to Try Again?
                      </h3>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        Submit a new appeal with updated information or additional context.
                      </p>
                    </div>
                  </div>
                  <Link href={`/decisions/${appeal.decisionId}/appeal`}>
                    <Button className="w-full sm:w-auto">
                      <RefreshCcw className="mr-2 h-4 w-4" />
                      Submit New Appeal
                      <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Support Resources */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Support Resources</CardTitle>
            </CardHeader>
            <CardContent>
              <button className="flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted">
                <MessageSquare className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Contact Support
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Get help from our team
                  </p>
                </div>
                <ExternalLink className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
              </button>
            </CardContent>
          </Card>
        </>
      )}

      {/* Back to Dashboard */}
      <div className="flex justify-start">
        <Link href="/dashboard">
          <Button variant="ghost" className="text-muted-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  )
}
