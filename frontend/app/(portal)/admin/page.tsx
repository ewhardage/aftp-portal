"use client"

import { useMemo } from "react"
import { useMetrics } from "@/hooks/use-metrics"
import { usePendingAppeals } from "@/hooks/use-pending-appeals"
import { StatCard } from "@/components/stat-card"
import { StatusBadge } from "@/components/status-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import {
  FileSearch,
  ClipboardList,
  TrendingUp,
  Clock,
  BarChart3,
  Users,
  CheckCircle2,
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
} from "recharts"

const decisionOverTimeData = [
  { month: "Sep", granted: 42, denied: 12, prioritized: 18 },
  { month: "Oct", granted: 48, denied: 15, prioritized: 22 },
  { month: "Nov", granted: 52, denied: 10, prioritized: 25 },
  { month: "Dec", granted: 58, denied: 8, prioritized: 28 },
  { month: "Jan", granted: 61, denied: 14, prioritized: 24 },
  { month: "Feb", granted: 55, denied: 11, prioritized: 26 },
]

const appealRateData = [
  { month: "Sep", rate: 8 },
  { month: "Oct", rate: 12 },
  { month: "Nov", rate: 6 },
  { month: "Dec", rate: 9 },
  { month: "Jan", rate: 14 },
  { month: "Feb", rate: 10 },
]

const decisionByTypeData = [
  { name: "Priority Access", value: 38, fill: "hsl(192, 70%, 38%)" },
  { name: "Service Request", value: 32, fill: "hsl(152, 60%, 42%)" },
  { name: "Content Recommendation", value: 20, fill: "hsl(38, 92%, 50%)" },
  { name: "Account Review", value: 10, fill: "hsl(210, 60%, 50%)" },
]

const trustScoreData = [
  { month: "Sep", score: 72 },
  { month: "Oct", score: 74 },
  { month: "Nov", score: 78 },
  { month: "Dec", score: 76 },
  { month: "Jan", score: 81 },
  { month: "Feb", score: 83 },
]

const recentActivity = [
  {
    action: "Decision Made",
    entityId: "DEC-001",
    type: "Priority Access",
    result: "Granted" as const,
    time: "2 hours ago",
  },
  {
    action: "Appeal Submitted",
    entityId: "APL-2026-0042",
    type: "Service Request",
    result: "Pending" as const,
    time: "5 hours ago",
  },
  {
    action: "Decision Made",
    entityId: "DEC-002",
    type: "Service Request",
    result: "Denied" as const,
    time: "1 day ago",
  },
  {
    action: "Appeal Resolved",
    entityId: "APL-2026-0038",
    type: "Priority Access",
    result: "Denied" as const,
    time: "3 days ago",
  },
  {
    action: "Appeal Resolved",
    entityId: "APL-2026-0031",
    type: "Service Request",
    result: "Approved" as const,
    time: "5 days ago",
  },
]

export default function AdminDashboardPage() {
  // Fetch metrics for last 30 days - memoize dates to prevent re-fetching
  const { startDate, endDate } = useMemo(() => {
    const end = new Date()
    const start = new Date()
    start.setDate(start.getDate() - 30)
    return { startDate: start, endDate: end }
  }, []) // Empty deps - only calculate once on mount

  const { metrics, loading: metricsLoading } = useMetrics(startDate, endDate)
  const { appeals: pendingAppeals, loading: appealsLoading } = usePendingAppeals()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Admin Overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor decision outcomes, appeal trends, and system health.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Decisions"
          value={metricsLoading ? "..." : (metrics?.totalDecisions?.toString() || "0")}
          icon={FileSearch}
        />
        <StatCard
          title="Pending Appeals"
          value={appealsLoading ? "..." : pendingAppeals.filter(a => a.status === "Under Review" || a.status === "Submitted").length.toString()}
          icon={ClipboardList}
        />
        <StatCard
          title="Appeal Rate"
          value={metricsLoading ? "..." : metrics && metrics.totalDecisions > 0 
            ? `${Math.round((metrics.totalAppeals / metrics.totalDecisions) * 100 * 10) / 10}%`
            : "0%"}
          icon={TrendingUp}
        />
        <StatCard
          title="Appeal Approval Rate"
          value={metricsLoading ? "..." : `${Math.round((metrics?.appealApprovalRate || 0) * 100)}%`}
          icon={CheckCircle2}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Decision Outcomes Over Time */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-4 w-4 text-primary" />
              Decision Outcomes Over Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={decisionOverTimeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 16%, 88%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(210, 10%, 46%)" />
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
                <Line
                  type="monotone"
                  dataKey="granted"
                  stroke="hsl(152, 60%, 42%)"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  name="Granted"
                />
                <Line
                  type="monotone"
                  dataKey="denied"
                  stroke="hsl(0, 72%, 51%)"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  name="Denied"
                />
                <Line
                  type="monotone"
                  dataKey="prioritized"
                  stroke="hsl(210, 60%, 50%)"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  name="Prioritized"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Appeal Rate Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-primary" />
              Appeal Rate Trends (%)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={appealRateData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 16%, 88%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(210, 10%, 46%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(210, 10%, 46%)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(0, 0%, 100%)",
                    border: "1px solid hsl(210, 16%, 88%)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="rate"
                  fill="hsl(38, 92%, 50%)"
                  radius={[4, 4, 0, 0]}
                  name="Appeal Rate %"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Trust Score */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-primary" />
              User Trust Score Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={trustScoreData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 16%, 88%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(210, 10%, 46%)" />
                <YAxis
                  domain={[60, 100]}
                  tick={{ fontSize: 12 }}
                  stroke="hsl(210, 10%, 46%)"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(0, 0%, 100%)",
                    border: "1px solid hsl(210, 16%, 88%)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="hsl(192, 70%, 38%)"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  name="Trust Score"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Decisions by Type */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-4 w-4 text-primary" />
              Decisions by Type
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={decisionByTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {decisionByTypeData.map((entry, index) => (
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
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentActivity.map((activity, index) => (
              <div
                key={index}
                className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-foreground">
                      {activity.action}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity.entityId} &middot; {activity.type}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={activity.result} />
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {activity.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
