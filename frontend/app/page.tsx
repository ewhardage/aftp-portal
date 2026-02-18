import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Shield,
  Eye,
  HelpCircle,
  Scale,
  FileSearch,
  Users,
  ArrowRight,
  CheckCircle2,
  Lock,
} from "lucide-react"

const principles = [
  {
    icon: Eye,
    title: "Transparency Within Limits",
    description:
      "We explain decisions using general terms so you can understand what happened — without exposing proprietary systems.",
  },
  {
    icon: HelpCircle,
    title: "Your Right to Question",
    description:
      "Every decision can be questioned. Get detailed explanations about the factors that shaped your outcome.",
  },
  {
    icon: Scale,
    title: "Meaningful Appeal Process",
    description:
      "Disagree with a decision? Submit a formal appeal reviewed by a real person — not an algorithm.",
  },
  {
    icon: FileSearch,
    title: "Full Audit Trail",
    description:
      "Every decision and action is logged and traceable. Our internal processes are held to the highest accountability standards.",
  },
  {
    icon: Users,
    title: "Human Oversight",
    description:
      "Automated decisions are subject to human review. Appeals are always handled by trained reviewers.",
  },
  {
    icon: CheckCircle2,
    title: "Decisions Aren't Final",
    description:
      "Your account profile evolves over time. A decision today may change tomorrow as your engagement grows.",
  },
]

const transparencyLevels = [
  {
    level: "Level 1",
    title: "Public Portal",
    subtitle: "What You See",
    icon: Eye,
    color: "bg-emerald-500",
    items: [
      "General explanations of decisions",
      "Factors considered (in general terms)",
      "Your profile category",
      "Actionable guidance for improvement",
    ],
  },
  {
    level: "Level 2",
    title: "Internal Audit",
    subtitle: "What Supports Accountability",
    icon: FileSearch,
    color: "bg-blue-500",
    items: [
      "Full audit trail of all decisions",
      "Traceability to decision source",
      "Human override documentation",
      "Process consistency verification",
    ],
  },
  {
    level: "Level 3",
    title: "Protected",
    subtitle: "What Stays Secure",
    icon: Lock,
    color: "bg-slate-500",
    items: [
      "Proprietary algorithms & logic",
      "Specific thresholds & weights",
      "Competitive advantage details",
      "Protected intellectual property",
    ],
  },
]

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/[0.06] to-background">
        <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8 lg:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-sm font-medium text-muted-foreground">
              <Shield className="h-4 w-4 text-primary" />
              Algorithmic Fairness & Transparency
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Understand the decisions{" "}
              <span className="text-primary">that affect you</span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              Our transparency portal gives you clear explanations of automated
              decisions, the ability to ask questions, and a meaningful appeal
              process — all reviewed by real people.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link href="/dashboard">
                <Button size="lg" className="w-full sm:w-auto">
                  View My Decisions
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="#transparency-levels">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  How It Works
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Key Principles */}
      <section className="border-b py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Built on Fairness, Driven by Accountability
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Every feature of this portal was designed to balance meaningful
              transparency with responsible disclosure.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {principles.map((principle) => (
              <Card key={principle.title} className="transition-shadow hover:shadow-md">
                <CardContent className="p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <principle.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-foreground">
                    {principle.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {principle.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Transparency Levels */}
      <section
        id="transparency-levels"
        className="border-b py-16 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Three Levels of Transparency
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              We balance openness with protection — disclosing what helps you
              while safeguarding what must remain secure.
            </p>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {transparencyLevels.map((level) => (
              <Card key={level.level} className="overflow-hidden">
                <div className={`${level.color} p-4`}>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                      <level.icon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-white/70">
                        {level.level}
                      </p>
                      <p className="text-lg font-bold text-white">
                        {level.title}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-white/80">
                    {level.subtitle}
                  </p>
                </div>
                <CardContent className="p-6">
                  <ul className="space-y-3">
                    {level.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <Card className="border-primary/20 bg-primary/[0.03]">
            <CardContent className="p-8 text-center lg:p-12">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                Ready to see your decisions?
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
                View automated decisions, get clear explanations, and exercise
                your right to question or appeal.
              </p>
              <div className="mt-6">
                <Link href="/dashboard">
                  <Button size="lg">
                    Go to My Dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-xs text-muted-foreground lg:px-8">
          <p>
            Algorithmic Fairness & Transparency Portal — Designed with
            stakeholder-driven principles for meaningful transparency.
          </p>
        </div>
      </footer>
    </div>
  )
}
