/**
 * API Client for AFTP Portal
 * Handles all communication with the .NET backend API
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5002/api';

export interface ApiError {
  error: string;
}

export interface Decision {
  id: number;
  userId: string;
  decisionType: string;
  decisionResult: string;
  decisionDate: string;
  generalFactors: string | null;
  personaCategory: string | null;
  explanation: string | null;
  createdAt: string;
}

export interface Appeal {
  id: number;
  decisionId: number;
  appealTrackingNumber: string;
  userExplanation: string | null;
  additionalContext: string | null;
  status: string;
  reviewerId: string | null;
  reviewDate: string | null;
  reviewRationale: string | null;
  guidanceProvided: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

export interface Question {
  id: number;
  decisionId: number;
  userQuestion: string | null;
  detailedExplanation: string | null;
  createdAt: string;
}

export interface Metrics {
  totalDecisions: number;
  decisionsByResult: Record<string, number>;
  totalAppeals: number;
  appealsByStatus: Record<string, number>;
  appealApprovalRate: number;
}

// API returns Dictionary<string, object>, so we need to handle it
export type ApiMetricsResponse = {
  totalDecisions: number;
  decisionsByResult: Record<string, number>;
  totalAppeals: number;
  appealsByStatus: Record<string, number>;
  appealApprovalRate: number;
};

class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error: ApiError = await response.json().catch(() => ({
        error: `HTTP ${response.status}: ${response.statusText}`,
      }));
      throw new Error(error.error || `Request failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Decisions
  async getDecision(id: number): Promise<Decision> {
    return this.request<Decision>(`/decisions/${id}`);
  }

  async getDecisionsByUser(
    userId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<Decision[]> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate.toISOString());
    if (endDate) params.append('endDate', endDate.toISOString());
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<Decision[]>(`/decisions/user/${userId}${query}`);
  }

  async createDecision(data: {
    userId: string;
    decisionType: string;
    decisionResult: string;
    proprietaryFactors: string[];
    personaCategory?: string;
  }): Promise<Decision> {
    return this.request<Decision>('/decisions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Appeals
  async getAppeal(trackingNumber: string): Promise<Appeal> {
    return this.request<Appeal>(`/appeals/${trackingNumber}`);
  }

  async getAppealsByDecision(decisionId: number): Promise<Appeal[]> {
    return this.request<Appeal[]>(`/appeals/decision/${decisionId}`);
  }

  async getPendingAppeals(): Promise<Appeal[]> {
    return this.request<Appeal[]>('/appeals/pending');
  }

  async createAppeal(data: {
    decisionId: number;
    userExplanation?: string;
    additionalContext?: string;
  }): Promise<Appeal> {
    return this.request<Appeal>('/appeals', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async reviewAppeal(
    id: number,
    data: {
      reviewerId: string;
      status: 'Approved' | 'Denied';
      reviewRationale?: string;
      guidanceProvided?: string;
    }
  ): Promise<Appeal> {
    return this.request<Appeal>(`/appeals/${id}/review`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Questions
  async getQuestion(id: number): Promise<Question> {
    return this.request<Question>(`/questions/${id}`);
  }

  async getQuestionsByDecision(decisionId: number): Promise<Question[]> {
    return this.request<Question[]>(`/decisions/${decisionId}/questions`);
  }

  async createQuestion(
    decisionId: number,
    userQuestion?: string
  ): Promise<Question> {
    return this.request<Question>(`/decisions/${decisionId}/questions`, {
      method: 'POST',
      body: JSON.stringify({ userQuestion }),
    });
  }

  // Metrics
  async getMetrics(startDate?: Date, endDate?: Date): Promise<Metrics> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate.toISOString());
    if (endDate) params.append('endDate', endDate.toISOString());
    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await this.request<ApiMetricsResponse>(`/metrics${query}`);
    // Transform the response to match our Metrics interface
    return {
      totalDecisions: response.totalDecisions || 0,
      decisionsByResult: response.decisionsByResult || {},
      totalAppeals: response.totalAppeals || 0,
      appealsByStatus: response.appealsByStatus || {},
      appealApprovalRate: response.appealApprovalRate || 0,
    };
  }

  // Seed Data
  async seedData(): Promise<{
    message: string;
    results: {
      decisionsCreated: number;
      appealsCreated: number;
      questionsCreated: number;
      errors: string[];
    };
  }> {
    return this.request('/seed', {
      method: 'POST',
    });
  }

  // Audit Trail
  async getAuditTrails(params?: {
    startDate?: Date;
    endDate?: Date;
    entityType?: string;
    entityId?: number;
  }): Promise<AuditTrail[]> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate.toISOString());
    if (params?.endDate) queryParams.append('endDate', params.endDate.toISOString());
    if (params?.entityType) queryParams.append('entityType', params.entityType);
    if (params?.entityId) queryParams.append('entityId', params.entityId.toString());
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
    return this.request<AuditTrail[]>(`/audittrail${query}`);
  }

  async getAuditTrail(id: number): Promise<AuditTrail> {
    return this.request<AuditTrail>(`/audittrail/${id}`);
  }
}

export interface AuditTrail {
  id: number;
  entityType: string;
  entityId: number;
  action: string;
  generalFactors: string | null;
  explanation: string | null;
  reviewerId: string | null;
  createdAt: string;
}

export const apiClient = new ApiClient();
