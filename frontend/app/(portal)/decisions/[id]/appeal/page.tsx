"use client"

import { use, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { notFound } from "next/navigation"
import { useDecision } from "@/hooks/use-decision"
import { apiClient } from "@/lib/api-client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  Upload,
  Info,
  CheckCircle2,
  Circle,
  ArrowLeft,
  Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const steps = [
  { label: "Explain", number: 1 },
  { label: "Details", number: 2 },
  { label: "Submit", number: 3 },
]

function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center justify-center gap-2" role="navigation" aria-label="Appeal submission progress">
      {steps.map((step, index) => (
        <div key={step.number} className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors",
                currentStep > step.number
                  ? "bg-primary text-primary-foreground"
                  : currentStep === step.number
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
              )}
              aria-current={currentStep === step.number ? "step" : undefined}
            >
              {currentStep > step.number ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                step.number
              )}
            </div>
            <span
              className={cn(
                "text-sm font-medium",
                currentStep >= step.number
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
                "mx-2 h-px w-8 sm:w-12",
                currentStep > step.number ? "bg-primary" : "bg-border"
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}

export default function AppealSubmissionPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const { decision, loading, error } = useDecision(id)

  const [currentStep, setCurrentStep] = useState(1)
  const [reason, setReason] = useState("")
  const [additionalContext, setAdditionalContext] = useState("")
  const [dragActive, setDragActive] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [submitting, setSubmitting] = useState(false)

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

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFiles((prev) => [...prev, ...Array.from(e.dataTransfer.files)])
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files!)])
    }
  }

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const decisionId = parseInt(id)
      if (isNaN(decisionId)) {
        toast.error("Invalid decision ID")
        setSubmitting(false)
        return
      }

      const appeal = await apiClient.createAppeal({
        decisionId,
        userExplanation: reason || undefined,
        additionalContext: additionalContext || undefined,
      })

      toast.success("Your appeal has been submitted successfully!")
      router.push(`/appeals/${appeal.appealTrackingNumber}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit appeal")
      setSubmitting(false)
    }
  }

  const canProceedStep1 = reason.trim().length >= 10
  const canProceedStep2 = true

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
            <BreadcrumbPage>Submit Appeal</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Appeal Decision
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tell us why you disagree with the{" "}
          <span className="font-medium text-foreground">{decision.type}</span>{" "}
          decision. We take every appeal seriously.
        </p>
      </div>

      {/* Step Indicator */}
      <StepIndicator currentStep={currentStep} />

      {/* Step 1: Explain */}
      {currentStep === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Why do you disagree with this decision?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reason">Your Explanation</Label>
              <Textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Please describe why you believe this decision should be reconsidered. For example, you might mention changes in your activity, factors you think were not considered, or information that may not have been available at the time of the decision..."
                rows={6}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                Be as specific as you can. The more detail you provide, the
                better we can review your appeal.
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <Link href={`/decisions/${decision.id}`}>
                <Button variant="ghost">Cancel</Button>
              </Link>
              <Button
                onClick={() => setCurrentStep(2)}
                disabled={!canProceedStep1}
              >
                Continue
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Details */}
      {currentStep === 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Additional Context (Optional)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="context">
                Any additional information or context
              </Label>
              <Textarea
                id="context"
                value={additionalContext}
                onChange={(e) => setAdditionalContext(e.target.value)}
                placeholder="Is there anything else you'd like us to know? Additional context can help us make a more informed review..."
                rows={4}
                className="resize-none"
              />
            </div>

            {/* File Upload */}
            <div className="space-y-2">
              <Label>Supporting Documents (Optional)</Label>
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={cn(
                  "flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors",
                  dragActive
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/40"
                )}
              >
                <Upload className="mb-3 h-8 w-8 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">
                  Drag and drop files here
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  or click to browse
                </p>
                <input
                  type="file"
                  multiple
                  onChange={handleFileInput}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  style={{ position: "relative" }}
                />
              </div>
              {files.length > 0 && (
                <div className="space-y-2">
                  {files.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-md border bg-muted/50 px-3 py-2"
                    >
                      <span className="truncate text-sm text-foreground">
                        {file.name}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(index)}
                        className="h-auto px-2 py-1 text-xs text-muted-foreground hover:text-destructive"
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-between gap-3">
              <Button variant="ghost" onClick={() => setCurrentStep(1)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button onClick={() => setCurrentStep(3)}>Continue</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Review & Submit */}
      {currentStep === 3 && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Review Your Appeal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Decision Being Appealed
                </p>
                <p className="text-sm text-foreground">
                  {decision.type} ({decision.id}) - {decision.result}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Your Explanation
                </p>
                <p className="text-sm leading-relaxed text-foreground">
                  {reason}
                </p>
              </div>
              {additionalContext && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Additional Context
                  </p>
                  <p className="text-sm leading-relaxed text-foreground">
                    {additionalContext}
                  </p>
                </div>
              )}
              {files.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Attached Files
                  </p>
                  <ul className="list-inside list-disc text-sm text-foreground">
                    {files.map((file, i) => (
                      <li key={i}>{file.name}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-between gap-3">
            <Button variant="ghost" onClick={() => setCurrentStep(2)}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Appeal
            </Button>
          </div>
        </div>
      )}

      {/* What Happens Next */}
      <Card className="border-primary/20 bg-primary/[0.03]">
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Info className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-primary">
                What Happens Next
              </h4>
              <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-muted-foreground">
                <li className="flex items-start gap-2">
                  <Circle className="mt-1.5 h-2 w-2 shrink-0 fill-primary text-primary" />
                  Your appeal will be assigned to a human reviewer within 24
                  hours
                </li>
                <li className="flex items-start gap-2">
                  <Circle className="mt-1.5 h-2 w-2 shrink-0 fill-primary text-primary" />
                  The reviewer will consider all the information you provide
                </li>
                <li className="flex items-start gap-2">
                  <Circle className="mt-1.5 h-2 w-2 shrink-0 fill-primary text-primary" />
                  Most appeals are resolved within 5 business days
                </li>
                <li className="flex items-start gap-2">
                  <Circle className="mt-1.5 h-2 w-2 shrink-0 fill-primary text-primary" />
                  {"You'll receive a notification when a decision is made"}
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
