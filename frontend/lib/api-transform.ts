/**
 * Transform API responses to frontend format
 */

import type { Decision as ApiDecision, Appeal as ApiAppeal, Question as ApiQuestion } from './api-client';
import type { Decision, Appeal } from './mock-data';

export function transformApiDecision(apiDecision: ApiDecision): Decision {
  // Parse generalFactors JSON string and remove duplicates
  const factorsRaw = apiDecision.generalFactors 
    ? JSON.parse(apiDecision.generalFactors) as string[]
    : [];
  
  // Remove duplicates while preserving order
  const factors = Array.from(new Set(factorsRaw));

  return {
    id: apiDecision.id.toString(),
    type: apiDecision.decisionType,
    result: apiDecision.decisionResult as "Granted" | "Denied" | "Prioritized",
    date: apiDecision.decisionDate.split('T')[0], // Extract date part
    explanation: apiDecision.explanation || '',
    detailedExplanation: apiDecision.explanation || '', // Use explanation as detailed for now
    factors: factors,
    primaryFactors: Math.min(2, factors.length), // First 2 are primary
    profileCategory: apiDecision.personaCategory || 'Standard User',
    profileCategoryDescription: getPersonaDescription(apiDecision.personaCategory),
    guidanceMessage: generateGuidanceMessage(apiDecision.decisionResult, apiDecision.personaCategory),
  };
}

export function transformApiAppeal(apiAppeal: ApiAppeal): Appeal {
  // Map API status to frontend status
  let status: "Submitted" | "Under Review" | "Approved" | "Denied";
  if (apiAppeal.status === "Pending") {
    status = "Under Review";
  } else if (apiAppeal.status === "Approved") {
    status = "Approved";
  } else if (apiAppeal.status === "Denied") {
    status = "Denied";
  } else {
    status = "Submitted";
  }

  return {
    id: apiAppeal.id,
    trackingNumber: apiAppeal.appealTrackingNumber,
    decisionId: apiAppeal.decisionId.toString(),
    decisionType: '', // Will need to fetch from decision
    status: status,
    dateSubmitted: apiAppeal.createdAt.split('T')[0],
    userExplanation: apiAppeal.userExplanation || '',
    additionalContext: apiAppeal.additionalContext || '',
    reviewerNotes: apiAppeal.reviewRationale || undefined,
    resolvedDate: apiAppeal.resolvedAt ? apiAppeal.resolvedAt.split('T')[0] : undefined,
    whatChanged: apiAppeal.reviewRationale || undefined,
  };
}

// Question transformation - adjust based on actual frontend Question type if needed
export function transformApiQuestion(apiQuestion: ApiQuestion) {
  return {
    id: apiQuestion.id.toString(),
    decisionId: apiQuestion.decisionId.toString(),
    question: apiQuestion.userQuestion || '',
    answer: apiQuestion.detailedExplanation || '',
    date: apiQuestion.createdAt.split('T')[0],
  };
}

// Audit Trail transformation
export function transformApiAuditTrail(apiTrail: {
  id: number;
  entityType: string;
  entityId: number;
  action: string;
  generalFactors: string | null;
  explanation: string | null;
  reviewerId: string | null;
  createdAt: string;
}) {
  const factors = apiTrail.generalFactors 
    ? JSON.parse(apiTrail.generalFactors) as string[]
    : [];

  return {
    id: apiTrail.id.toString(),
    timestamp: apiTrail.createdAt,
    entityType: apiTrail.entityType,
    entityId: apiTrail.entityId.toString(),
    action: apiTrail.action,
    factors: factors,
    reviewer: apiTrail.reviewerId || 'System',
    details: apiTrail.explanation || '',
  };
}

function getPersonaDescription(persona: string | null): string {
  const descriptions: Record<string, string> = {
    'High Engagement': 'Users in the High Engagement category demonstrate consistent engagement and regular activity patterns. This category is associated with higher eligibility for priority services.',
    'Active User': 'Users in the Active User category demonstrate consistent engagement and regular activity patterns. This category is associated with higher eligibility for priority services.',
    'Regular User': 'Users in the Regular User category show moderate engagement with the platform. Eligibility varies based on specific factors.',
    'New User': 'Users in the New User category are new to the platform. Eligibility may improve as account history develops.',
    'Established User': 'Users in the Established User category have a longer account history. Eligibility is based on multiple factors.',
  };
  return descriptions[persona || ''] || 'Standard user category based on account characteristics.';
}

function generateGuidanceMessage(result: string, persona: string | null): string {
  if (result === "Granted") {
    return "This decision is final. Continue using the platform regularly to maintain your status.";
  }
  
  return "This decision isn't final. You can reapply or appeal in the future. Increasing your platform engagement and activity may improve future decisions.";
}
