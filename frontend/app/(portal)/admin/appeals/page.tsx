"use client"

import { useState } from "react"
import { usePendingAppeals } from "@/hooks/use-pending-appeals"
import { useDecision } from "@/hooks/use-decision"
import { apiClient } from "@/lib/api-client"
import type { Appeal } from "@/lib/mock-data"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import {
  ClipboardList,
  Calendar,
  Eye,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react"
import { formatDateLong } from "@/lib/format-date"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

function AppealCard({
  appeal,
  onReview,
}: {
  appeal: Appeal
  onReview: (appeal: Appeal) => void
}) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-semibold text-foreground">
                {appeal.trackingNumber}
              </span>
              <StatusBadge status={appeal.status} />
            </div>
            <p className="text-sm text-muted-foreground">
              {appeal.decisionType} &middot; Decision{" "}
              {appeal.decisionId}
            </p>
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {appeal.userExplanation}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <time dateTime={appeal.dateSubmitted}>
                {formatDateLong(appeal.dateSubmitted)}
              </time>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={() => onReview(appeal)}
          >
            <Eye className="mr-1.5 h-3.5 w-3.5" />
            Review
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default function AdminAppealsPage() {
  const { appeals: allAppeals, loading, error, refetch } = usePendingAppeals()
  const [reviewingAppeal, setReviewingAppeal] = useState<Appeal | null>(null)
  const [reviewDecision, setReviewDecision] = useState<
    "approve" | "deny" | null
  >(null)
  const [rationale, setRationale] = useState("")
  const [guidance, setGuidance] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const pendingAppeals = allAppeals.filter(
    (a) => a.status === "Submitted" || a.status === "Under Review"
  )
  const resolvedAppeals = allAppeals.filter(
    (a) => a.status === "Approved" || a.status === "Denied"
  )

  const { decision: originalDecision } = useDecision(reviewingAppeal?.decisionId || '')

  const handleSubmitReview = async () => {
    if (!reviewingAppeal) return
    
    if (!rationale.trim()) {
      toast.error("Please provide a rationale for your decision.")
      return
    }
    if (reviewDecision === "deny" && !guidance.trim()) {
      toast.error("Please provide guidance for denied appeals.")
      return
    }

    setSubmitting(true)
    try {
      const appealId = reviewingAppeal.id
      if (!appealId) {
        toast.error("Invalid appeal ID — please refresh and try again.")
        setSubmitting(false)
        return
      }

      await apiClient.reviewAppeal(appealId, {
        reviewerId: "admin-001", // TODO: Get from auth context
        status: reviewDecision === "approve" ? "Approved" : "Denied",
        reviewRationale: rationale,
        guidanceProvided: reviewDecision === "deny" ? guidance : undefined,
      })

      toast.success(
        `Appeal ${reviewingAppeal.trackingNumber} has been ${
          reviewDecision === "approve" ? "approved" : "denied"
        }.`
      )
      setReviewingAppeal(null)
      setReviewDecision(null)
      setRationale("")
      setGuidance("")
      refetch() // Refresh the appeals list
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit review")
    } finally {
      setSubmitting(false)
    }
  }

  const closeReview = () => {
    setReviewingAppeal(null)
    setReviewDecision(null)
    setRationale("")
    setGuidance("")
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Appeal Review Queue
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review and resolve pending user appeals.
        </p>
      </div>

      {/* Pending Appeals */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">
            Pending Appeals
          </h2>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
            {loading ? "..." : pendingAppeals.length}
          </span>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-sm text-muted-foreground">Loading appeals...</span>
          </div>
        ) : error ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-sm font-medium text-destructive">{error}</p>
            </CardContent>
          </Card>
        ) : pendingAppeals.length > 0 ? (
          <div className="space-y-3">
            {pendingAppeals.map((appeal) => (
              <AppealCard
                key={appeal.trackingNumber}
                appeal={appeal}
                onReview={setReviewingAppeal}
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <CheckCircle2 className="mb-3 h-8 w-8 text-emerald-500" />
              <p className="text-sm font-medium text-muted-foreground">
                All appeals have been reviewed!
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Resolved Appeals */}
      {resolvedAppeals.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-muted-foreground">
            Recently Resolved
          </h2>
          <div className="space-y-3">
            {resolvedAppeals.map((appeal) => (
              <AppealCard
                key={appeal.trackingNumber}
                appeal={appeal}
                onReview={setReviewingAppeal}
              />
            ))}
          </div>
        </div>
      )}

      {/* Review Dialog */}
      <Dialog open={!!reviewingAppeal} onOpenChange={(open) => !open && closeReview()}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review Appeal</DialogTitle>
            <DialogDescription>
              {reviewingAppeal?.trackingNumber} &middot;{" "}
              {reviewingAppeal?.decisionType}
            </DialogDescription>
          </DialogHeader>

          {reviewingAppeal && (
            <div className="space-y-5">
              {/* Original Decision */}
              {originalDecision && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Original Decision
                  </p>
                  <div className="rounded-lg border bg-muted/30 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">
                        {originalDecision.type}
                      </span>
                      <StatusBadge status={originalDecision.result} />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {originalDecision.explanation}
                    </p>
                  </div>
                </div>
              )}

              <Separator />

              {/* User Appeal */}
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {"User's Appeal"}
                </p>
                <div className="rounded-lg border p-4">
                  <p className="text-sm leading-relaxed text-foreground">
                    {reviewingAppeal.userExplanation}
                  </p>
                  {reviewingAppeal.additionalContext && (
                    <div className="mt-3 border-t pt-3">
                      <p className="text-xs font-medium text-muted-foreground">
                        Additional Context
                      </p>
                      <p className="mt-1 text-sm text-foreground">
                        {reviewingAppeal.additionalContext}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              {/* Decision Buttons */}
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Your Decision
                </p>
                <div className="flex gap-3">
                  <Button
                    variant={
                      reviewDecision === "approve" ? "default" : "outline"
                    }
                    className={cn(
                      "flex-1",
                      reviewDecision === "approve" &&
                        "bg-emerald-600 text-white hover:bg-emerald-700"
                    )}
                    onClick={() => setReviewDecision("approve")}
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Approve
                  </Button>
                  <Button
                    variant={reviewDecision === "deny" ? "default" : "outline"}
                    className={cn(
                      "flex-1",
                      reviewDecision === "deny" &&
                        "bg-red-600 text-white hover:bg-red-700"
                    )}
                    onClick={() => setReviewDecision("deny")}
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Deny
                  </Button>
                </div>
              </div>

              {/* Rationale */}
              {reviewDecision && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="rationale">
                      Rationale{" "}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="rationale"
                      value={rationale}
                      onChange={(e) => setRationale(e.target.value)}
                      placeholder="Explain the reasoning behind your decision..."
                      rows={3}
                      className="resize-none"
                    />
                  </div>

                  {reviewDecision === "deny" && (
                    <div className="space-y-2">
                      <Label htmlFor="guidance">
                        Guidance for User{" "}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        id="guidance"
                        value={guidance}
                        onChange={(e) => setGuidance(e.target.value)}
                        placeholder="Provide actionable steps the user can take..."
                        rows={3}
                        className="resize-none"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="ghost" onClick={closeReview}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmitReview}
              disabled={!reviewDecision || submitting}
            >
              {submitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Submit Review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
