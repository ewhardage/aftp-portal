"use client"

import { useState, useMemo } from "react"
import { useMetrics } from "@/hooks/use-metrics"
import { StatCard } from "@/components/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Heart,
  MessageSquare,
  ClipboardList,
  CheckCircle2,
  TrendingUp,
  Calendar,
} from "lucide-react"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Area,
  AreaChart,
} from "recharts"

const allTrustData = [
  { date: "Week 1", current: 78, prevMonth: 72, prevQuarter: 65 },
  { date: "Week 2", current: 80, prevMonth: 73, prevQuarter: 67 },
  { date: "Week 3", current: 79, prevMonth: 76, prevQuarter: 68 },
  { date: "Week 4", current: 83, prevMonth: 74, prevQuarter: 70 },
  { date: "Week 5", current: 85, prevMonth: 77, prevQuarter: 71 },
  { date: "Week 6", current: 82, prevMonth: 78, prevQuarter: 69 },
  { date: "Week 7", current: 86, prevMonth: 76, prevQuarter: 72 },
  { date: "Week 8", current: 88, prevMonth: 79, prevQuarter: 73 },
  { date: "Week 9", current: 87, prevMonth: 80, prevQuarter: 74 },
  { date: "Week 10", current: 89, prevMonth: 81, prevQuarter: 75 },
  { date: "Week 11", current: 90, prevMonth: 82, prevQuarter: 76 },
  { date: "Week 12", current: 91, prevMonth: 83, prevQuarter: 77 },
]

const allSentimentData = [
  { date: "Week 1", positive: 62, neutral: 25, negative: 13 },
  { date: "Week 2", positive: 58, neutral: 28, negative: 14 },
  { date: "Week 3", positive: 65, neutral: 22, negative: 13 },
  { date: "Week 4", positive: 70, neutral: 20, negative: 10 },
  { date: "Week 5", positive: 68, neutral: 22, negative: 10 },
  { date: "Week 6", positive: 72, neutral: 18, negative: 10 },
  { date: "Week 7", positive: 74, neutral: 18, negative: 8 },
  { date: "Week 8", positive: 76, neutral: 16, negative: 8 },
  { date: "Week 9", positive: 75, neutral: 17, negative: 8 },
  { date: "Week 10", positive: 78, neutral: 15, negative: 7 },
  { date: "Week 11", positive: 79, neutral: 14, negative: 7 },
  { date: "Week 12", positive: 80, neutral: 13, negative: 7 },
]

const appealOutcomeColors: Record<string, string> = {
  Approved: "hsl(152, 60%, 42%)",
  Denied: "hsl(0, 72%, 51%)",
  Pending: "hsl(38, 92%, 50%)",
}

const allSatisfactionData = [
  { month: "Jul", score: 3.5 },
  { month: "Aug", score: 3.6 },
  { month: "Sep", score: 3.8 },
  { month: "Oct", score: 3.9 },
  { month: "Nov", score: 4.1 },
  { month: "Dec", score: 4.0 },
  { month: "Jan", score: 4.3 },
  { month: "Feb", score: 4.4 },
]

function getWeekCount(range: string): number {
  switch (range) {
    case "4-weeks": return 4
    case "8-weeks": return 8
    case "3-months": return 12
    case "6-months": return 12
    default: return 8
  }
}

export default function AdminMetricsPage() {
  const [dateRange, setDateRange] = useState("8-weeks")
  const [comparison, setComparison] = useState("month")

  // Calculate date range for API - memoize to prevent re-fetching
  const { startDate, endDate } = useMemo(() => {
    const end = new Date()
    const start = new Date()
    if (dateRange === "4-weeks") start.setDate(start.getDate() - 28)
    else if (dateRange === "8-weeks") start.setDate(start.getDate() - 56)
    else if (dateRange === "3-months") start.setMonth(start.getMonth() - 3)
    else if (dateRange === "6-months") start.setMonth(start.getMonth() - 6)
    return { startDate: start, endDate: end }
  }, [dateRange]) // Only recalculate when dateRange changes

  const { metrics, loading: metricsLoading } = useMetrics(startDate, endDate)

  const weeks = getWeekCount(dateRange)
  const previousKey = comparison === "month" ? "prevMonth" : "prevQuarter"

  const trustData = useMemo(() => {
    return allTrustData.slice(0, weeks).map((d) => ({
      date: d.date,
      current: d.current,
      previous: d[previousKey],
    }))
  }, [weeks, previousKey])

  const sentimentData = useMemo(() => allSentimentData.slice(0, weeks), [weeks])

  const satisfactionData = useMemo(() => {
    const monthCount = dateRange === "4-weeks" ? 2 : dateRange === "6-months" ? 8 : dateRange === "3-months" ? 4 : 6
    return allSatisfactionData.slice(-monthCount)
  }, [dateRange])

  const appealOutcomesData = useMemo(() => {
    if (!metrics?.appealsByStatus) return []
    return Object.entries(metrics.appealsByStatus).map(([name, value]) => ({
      name,
      value,
      fill: appealOutcomeColors[name] || "hsl(210, 16%, 78%)",
    }))
  }, [metrics?.appealsByStatus])

  const resolutionRate = useMemo(() => {
    if (!metrics?.appealsByStatus) return "0%"
    const approved = metrics.appealsByStatus["Approved"] || 0
    const denied = metrics.appealsByStatus["Denied"] || 0
    const resolved = approved + denied
    const total = metrics.totalAppeals || 0
    if (total === 0) return "0%"
    return `${((resolved / total) * 100).toFixed(1)}%`
  }, [metrics])

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Metrics Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track trust, sentiment, and appeal performance metrics.
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="h-9 w-[150px]">
              <Calendar className="mr-2 h-3.5 w-3.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="4-weeks">Last 4 Weeks</SelectItem>
              <SelectItem value="8-weeks">Last 8 Weeks</SelectItem>
              <SelectItem value="3-months">Last 3 Months</SelectItem>
              <SelectItem value="6-months">Last 6 Months</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex overflow-hidden rounded-md border">
            <Button
              variant={comparison === "month" ? "default" : "ghost"}
              size="sm"
              className="rounded-none"
              onClick={() => setComparison("month")}
            >
              vs. Month
            </Button>
            <Button
              variant={comparison === "quarter" ? "default" : "ghost"}
              size="sm"
              className="rounded-none"
              onClick={() => setComparison("quarter")}
            >
              vs. Quarter
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Decisions"
          value={metricsLoading ? "..." : metrics?.totalDecisions?.toString() || "0"}
          subtitle="this period"
          icon={ClipboardList}
        />
        <StatCard
          title="Total Appeals"
          value={metricsLoading ? "..." : metrics?.totalAppeals?.toString() || "0"}
          subtitle="this period"
          icon={ClipboardList}
          trend={{ value: "8", positive: false }}
        />
        <StatCard
          title="Resolution Rate"
          value={metricsLoading ? "..." : resolutionRate}
          subtitle="appeals resolved"
          icon={CheckCircle2}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Trust Score Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-primary" />
              Trust Score Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trustData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 16%, 88%)" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="hsl(210, 10%, 46%)" />
                <YAxis domain={[60, 100]} tick={{ fontSize: 12 }} stroke="hsl(210, 10%, 46%)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(0, 0%, 100%)",
                    border: "1px solid hsl(210, 16%, 88%)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey="current"
                  stroke="hsl(192, 70%, 38%)"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  name="Current Period"
                  animationDuration={800}
                />
                <Line
                  type="monotone"
                  dataKey="previous"
                  stroke="hsl(210, 16%, 78%)"
                  strokeWidth={1.5}
                  strokeDasharray="5 5"
                  dot={{ r: 3 }}
                  name={comparison === "month" ? "vs. Last Month" : "vs. Last Quarter"}
                  animationDuration={800}
                  animationBegin={200}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Sentiment Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquare className="h-4 w-4 text-primary" />
              Sentiment Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={sentimentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 16%, 88%)" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="hsl(210, 10%, 46%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(210, 10%, 46%)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(0, 0%, 100%)",
                    border: "1px solid hsl(210, 16%, 88%)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Area
                  type="monotone"
                  dataKey="positive"
                  stackId="1"
                  stroke="hsl(152, 60%, 42%)"
                  fill="hsl(152, 60%, 42%)"
                  fillOpacity={0.6}
                  name="Positive"
                  animationDuration={800}
                />
                <Area
                  type="monotone"
                  dataKey="neutral"
                  stackId="1"
                  stroke="hsl(210, 16%, 78%)"
                  fill="hsl(210, 16%, 78%)"
                  fillOpacity={0.6}
                  name="Neutral"
                  animationDuration={800}
                  animationBegin={150}
                />
                <Area
                  type="monotone"
                  dataKey="negative"
                  stackId="1"
                  stroke="hsl(0, 72%, 51%)"
                  fill="hsl(0, 72%, 51%)"
                  fillOpacity={0.6}
                  name="Negative"
                  animationDuration={800}
                  animationBegin={300}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Appeal Outcomes Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardList className="h-4 w-4 text-primary" />
              Appeal Outcomes Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={appealOutcomesData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={105}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                  animationDuration={1000}
                  animationBegin={0}
                >
                  {appealOutcomesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(0, 0%, 100%)",
                    border: "1px solid hsl(210, 16%, 88%)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* User Satisfaction Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Heart className="h-4 w-4 text-primary" />
              User Satisfaction (Avg. Rating)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={satisfactionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 16%, 88%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(210, 10%, 46%)" />
                <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} stroke="hsl(210, 10%, 46%)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(0, 0%, 100%)",
                    border: "1px solid hsl(210, 16%, 88%)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="score"
                  fill="hsl(192, 70%, 38%)"
                  radius={[4, 4, 0, 0]}
                  name="Satisfaction Score"
                  animationDuration={800}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
