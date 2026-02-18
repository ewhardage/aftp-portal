export type DecisionStatus = "Granted" | "Denied" | "Prioritized"
export type AppealStatus = "Submitted" | "Under Review" | "Approved" | "Denied"

export interface Decision {
  id: string
  type: string
  result: DecisionStatus
  date: string
  explanation: string
  detailedExplanation: string
  factors: string[]
  primaryFactors: number
  profileCategory: string
  profileCategoryDescription: string
  guidanceMessage: string
}

export interface Appeal {
  id?: number
  trackingNumber: string
  decisionId: string
  decisionType: string
  status: AppealStatus
  dateSubmitted: string
  userExplanation: string
  additionalContext: string
  reviewerNotes?: string
  resolvedDate?: string
  whatChanged?: string
}

export interface AuditEntry {
  id: string
  timestamp: string
  entityType: string
  entityId: string
  action: string
  factors: string[]
  reviewer: string
  details: string
}

export const mockUser = {
  name: "Alex Johnson",
  email: "alex.johnson@example.com",
  id: "USR-2847",
}

export const mockDecisions: Decision[] = [
  {
    id: "DEC-001",
    type: "Priority Access",
    result: "Granted",
    date: "2026-02-10",
    explanation: "You have been granted priority access based on your engagement history and account activity.",
    detailedExplanation: "After reviewing your account profile, our system determined that you qualify for priority access. This decision was based on a combination of factors including your engagement history, activity patterns, and overall account standing. Your profile consistently reflects the characteristics of an active and engaged user.",
    factors: ["Engagement History", "Activity Patterns", "Account Characteristics", "User Preferences"],
    primaryFactors: 2,
    profileCategory: "Active User",
    profileCategoryDescription: "Users in the Active User category demonstrate consistent engagement and regular activity patterns. This category is associated with higher eligibility for priority services.",
    guidanceMessage: "Great news! Your priority access is now active. Continue maintaining your engagement to keep this benefit.",
  },
  {
    id: "DEC-002",
    type: "Service Request",
    result: "Denied",
    date: "2026-02-08",
    explanation: "Your service request was not approved at this time based on current account characteristics.",
    detailedExplanation: "Our system reviewed your service request against several factors. Based on the current assessment of your account characteristics and activity patterns, the request could not be approved at this time. This does not reflect a permanent status and can change as your account profile evolves.",
    factors: ["Account Characteristics", "Activity Patterns", "Usage History"],
    primaryFactors: 2,
    profileCategory: "New User",
    profileCategoryDescription: "Users in the New User category are still building their account history. As your engagement grows, more services and features may become available to you.",
    guidanceMessage: "This decision isn't final. Here's how you can improve your chances: continue building your engagement history and explore more features of the platform.",
  },
  {
    id: "DEC-003",
    type: "Content Recommendation",
    result: "Prioritized",
    date: "2026-02-05",
    explanation: "Your content has been prioritized for wider distribution based on engagement signals.",
    detailedExplanation: "Based on an analysis of engagement signals and content quality indicators, your content has been selected for prioritized distribution. This means your content will be shown to a wider audience. The decision considers multiple factors related to content performance and user engagement patterns.",
    factors: ["Engagement History", "Content Quality", "User Preferences", "Community Standards"],
    primaryFactors: 2,
    profileCategory: "High Engagement",
    profileCategoryDescription: "Users in the High Engagement category have content that consistently receives positive engagement signals. This category is eligible for content amplification features.",
    guidanceMessage: "Your content is performing well! Keep creating quality content to maintain your prioritized status.",
  },
  {
    id: "DEC-004",
    type: "Service Request",
    result: "Granted",
    date: "2026-02-01",
    explanation: "Your service request has been approved based on your account standing and engagement history.",
    detailedExplanation: "After a comprehensive review, your service request has been approved. Your account standing, engagement history, and usage patterns all contributed positively to this decision. You can expect the service to be activated within the standard processing period.",
    factors: ["Account Characteristics", "Engagement History", "Service Eligibility"],
    primaryFactors: 2,
    profileCategory: "Active User",
    profileCategoryDescription: "Users in the Active User category demonstrate consistent engagement and regular activity patterns.",
    guidanceMessage: "Your request has been approved! You should see the changes reflected in your account shortly.",
  },
  {
    id: "DEC-005",
    type: "Priority Access",
    result: "Denied",
    date: "2026-01-28",
    explanation: "Priority access was not granted at this time based on current activity patterns.",
    detailedExplanation: "Your request for priority access was evaluated against our eligibility criteria. Based on current activity patterns and engagement levels, the system determined that the threshold for priority access has not yet been met. This is a temporary status that can change as your engagement grows.",
    factors: ["Activity Patterns", "Engagement History", "Account Age"],
    primaryFactors: 1,
    profileCategory: "New User",
    profileCategoryDescription: "Users in the New User category are still building their account history.",
    guidanceMessage: "This decision isn't final. Here's how you can improve your chances: increase your platform engagement and build a longer activity history.",
  },
]

export const mockAppeals: Appeal[] = [
  {
    trackingNumber: "APL-2026-0042",
    decisionId: "DEC-002",
    decisionType: "Service Request",
    status: "Under Review",
    dateSubmitted: "2026-02-09",
    userExplanation: "I believe my account activity demonstrates sufficient engagement for this service. I have been actively using the platform for several months.",
    additionalContext: "I recently increased my usage significantly and would like this to be considered.",
  },
  {
    trackingNumber: "APL-2026-0038",
    decisionId: "DEC-005",
    decisionType: "Priority Access",
    status: "Denied",
    dateSubmitted: "2026-01-29",
    userExplanation: "I feel the priority access denial doesn't reflect my actual engagement level.",
    additionalContext: "I have been a consistent user since joining.",
    reviewerNotes: "After review, the original decision stands. The user's activity patterns have not yet met the threshold for priority access. We recommend continuing to build engagement.",
    resolvedDate: "2026-02-03",
  },
  {
    trackingNumber: "APL-2026-0031",
    decisionId: "DEC-004",
    decisionType: "Service Request",
    status: "Approved",
    dateSubmitted: "2026-01-20",
    userExplanation: "The initial denial did not account for my recent activity changes.",
    additionalContext: "My engagement has increased substantially in the past month.",
    reviewerNotes: "Upon further review, the user's recent engagement patterns warrant approval.",
    resolvedDate: "2026-01-25",
    whatChanged: "Your service request has been upgraded from Denied to Granted based on updated engagement data.",
  },
]

export const mockAuditEntries: AuditEntry[] = [
  {
    id: "AUD-001",
    timestamp: "2026-02-10T14:32:00Z",
    entityType: "Decision",
    entityId: "DEC-001",
    action: "Decision Made",
    factors: ["Engagement History", "Activity Patterns"],
    reviewer: "System (Automated)",
    details: "Automated decision process completed. Priority Access granted based on engagement history scoring above threshold.",
  },
  {
    id: "AUD-002",
    timestamp: "2026-02-09T10:15:00Z",
    entityType: "Appeal",
    entityId: "APL-2026-0042",
    action: "Appeal Submitted",
    factors: ["Service Request", "Account Characteristics"],
    reviewer: "Pending Assignment",
    details: "User submitted appeal for decision DEC-002. Appeal queued for human review.",
  },
  {
    id: "AUD-003",
    timestamp: "2026-02-08T09:45:00Z",
    entityType: "Decision",
    entityId: "DEC-002",
    action: "Decision Made",
    factors: ["Account Characteristics", "Activity Patterns"],
    reviewer: "System (Automated)",
    details: "Automated decision process completed. Service Request denied due to insufficient account characteristics.",
  },
  {
    id: "AUD-004",
    timestamp: "2026-02-05T16:20:00Z",
    entityType: "Decision",
    entityId: "DEC-003",
    action: "Decision Made",
    factors: ["Engagement History", "Content Quality"],
    reviewer: "System (Automated)",
    details: "Content prioritization decision made. High engagement signals detected.",
  },
  {
    id: "AUD-005",
    timestamp: "2026-02-03T11:00:00Z",
    entityType: "Appeal",
    entityId: "APL-2026-0038",
    action: "Appeal Resolved",
    factors: ["Activity Patterns", "Engagement History"],
    reviewer: "Sarah Chen",
    details: "Appeal reviewed and denied. Original decision upheld. User advised to increase engagement.",
  },
  {
    id: "AUD-006",
    timestamp: "2026-01-25T14:30:00Z",
    entityType: "Appeal",
    entityId: "APL-2026-0031",
    action: "Appeal Resolved",
    factors: ["Service Request", "Engagement History"],
    reviewer: "Michael Park",
    details: "Appeal approved. Updated engagement data supports service request approval.",
  },
  {
    id: "AUD-007",
    timestamp: "2026-01-28T08:00:00Z",
    entityType: "Decision",
    entityId: "DEC-005",
    action: "Decision Made",
    factors: ["Activity Patterns", "Account Age"],
    reviewer: "System (Automated)",
    details: "Priority Access denied. Account activity below required threshold.",
  },
  {
    id: "AUD-008",
    timestamp: "2026-02-01T12:10:00Z",
    entityType: "Decision",
    entityId: "DEC-004",
    action: "Decision Made",
    factors: ["Account Characteristics", "Engagement History"],
    reviewer: "System (Automated)",
    details: "Service Request approved. All eligibility criteria met.",
  },
]

export const factorDescriptions: Record<string, { description: string; influence: string }> = {
  "Engagement History": {
    description: "This factor looks at your overall pattern of interaction with the platform over time, including how frequently and consistently you engage with different features.",
    influence: "Higher engagement generally leads to more favorable outcomes, as it indicates an active and invested user who benefits from enhanced services.",
  },
  "Activity Patterns": {
    description: "This factor considers when and how you use the platform, including the regularity and diversity of your activity across different features and time periods.",
    influence: "Consistent and diverse activity patterns are generally viewed positively, as they suggest genuine and sustained platform usage.",
  },
  "Account Characteristics": {
    description: "This factor evaluates general attributes of your account, such as how long you've been a member and how complete your profile is.",
    influence: "More established accounts with complete profiles tend to receive more favorable consideration, reflecting the trust built over time.",
  },
  "User Preferences": {
    description: "This factor considers the preferences and settings you've configured, including notification choices, content interests, and feature opt-ins.",
    influence: "Well-defined preferences help the system better understand your needs, which can lead to more personalized and favorable outcomes.",
  },
  "Content Quality": {
    description: "This factor assesses the general quality indicators of content you create or share, including how it resonates with other users.",
    influence: "Higher quality content that generates positive engagement signals tends to receive priority in content-related decisions.",
  },
  "Community Standards": {
    description: "This factor evaluates your adherence to platform guidelines and community norms, ensuring a positive environment for all users.",
    influence: "Maintaining good standing with community standards is essential for eligibility in content amplification and priority access features.",
  },
  "Usage History": {
    description: "This factor reviews your history of using specific platform services and features, including how actively you've utilized available resources.",
    influence: "Demonstrated usage of existing services can positively influence decisions about access to additional features and services.",
  },
  "Service Eligibility": {
    description: "This factor evaluates whether your account meets the baseline requirements for the requested service, considering multiple eligibility criteria.",
    influence: "Meeting all eligibility criteria is necessary for service approval. Some criteria may have higher weight depending on the service type.",
  },
  "Account Age": {
    description: "This factor considers how long your account has been active on the platform, reflecting the maturity and history of your membership.",
    influence: "Longer account tenure can contribute to more favorable decisions, as it represents sustained commitment to the platform.",
  },
}
