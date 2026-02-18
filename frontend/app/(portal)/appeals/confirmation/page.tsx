"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle2, Copy, ArrowRight, Clock, Eye, Bell, FileCheck } from "lucide-react"
import { toast } from "sonner"

const timelineSteps = [
  {
    icon: FileCheck,
    title: "Appeal Received",
    description: "Your appeal has been logged in our system and is awaiting assignment.",
    status: "complete" as const,
  },
  {
    icon: Eye,
    title: "Assigned to Reviewer",
    description: "A human reviewer will be assigned within 24 hours to examine your case.",
    status: "upcoming" as const,
  },
  {
    icon: Clock,
    title: "Under Review",
    description: "The reviewer will examine the original decision and your appeal explanation.",
    status: "upcoming" as const,
  },
  {
    icon: Bell,
    title: "Decision & Notification",
    description: "You will be notified of the outcome via your dashboard and email.",
    status: "upcoming" as const,
  },
]

export default function AppealConfirmationPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-16 text-muted-foreground">Loading...</div>}>
      <AppealConfirmationContent />
    </Suspense>
  )
}

function AppealConfirmationContent() {
  const searchParams = useSearchParams()
  const trackingNumber = searchParams.get("tracking") ?? "APL-2026-0042"

  const copyTrackingNumber = () => {
    navigator.clipboard.writeText(trackingNumber)
    toast.success("Tracking number copied to clipboard!")
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 py-8">
      {/* Success Header */}
      <div className="flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground">
          Your Appeal Has Been Submitted
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Thank you for taking the time to share your perspective. Every appeal
          is reviewed by a real person.
        </p>
      </div>

      {/* Tracking Number */}
      <Card className="border-primary/20 bg-primary/[0.03]">
        <CardContent className="flex flex-col items-center gap-3 p-6 sm:flex-row sm:justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Your Tracking Number
            </p>
            <p className="mt-0.5 text-xl font-bold tracking-wide text-foreground">
              {trackingNumber}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={copyTrackingNumber}>
            <Copy className="mr-2 h-3.5 w-3.5" />
            Copy
          </Button>
        </CardContent>
      </Card>

      {/* Timeline */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">
          What Happens Next
        </h2>
        <div className="space-y-0">
          {timelineSteps.map((step, index) => (
            <div key={index} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    step.status === "complete"
                      ? "bg-emerald-100 text-emerald-600"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <step.icon className="h-4 w-4" />
                </div>
                {index < timelineSteps.length - 1 && (
                  <div className="my-1 h-full w-px bg-border" />
                )}
              </div>
              <div className="pb-6">
                <p
                  className={`text-sm font-semibold ${
                    step.status === "complete"
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {step.title}
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href={`/appeals/${trackingNumber}`}>
          <Button className="w-full sm:w-auto">
            Track Your Appeal
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
        <Link href="/dashboard">
          <Button variant="outline" className="w-full sm:w-auto">
            Return to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  )
}
