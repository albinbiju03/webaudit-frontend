import type { AuditResult } from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://webaudit-backend.onrender.com";

export interface AIInsightAction {
  priority: "high" | "medium" | "low";
  issue: string;
  why_it_matters: string;
  action: string;
}

export interface AIInsights {
  summary: string;
  priority_actions: AIInsightAction[];
  seo_explanation: string;
  technical_explanation: string;
  performance_explanation: string;
  accessibility_explanation: string;
  security_explanation: string;
}

export interface AIInsightsResponse {
  status: "success" | "error" | "unavailable";
  provider?: string;
  model?: string;
  insights?: AIInsights;
  message?: string;
  details?: string;
  raw_response?: string;
}

async function parseResponse<T = any>(
  response: Response
): Promise<T> {
  let data: any = null;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      `Backend returned an invalid response (${response.status}).`
    );
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.details ||
      `Request failed with status ${response.status}.`;

    throw new Error(message);
  }

  return data as T;
}

export async function analyzeWebsite(
  website: string
): Promise<AuditResult> {
  const clean = website.trim();

  if (!clean) {
    throw new Error("Please enter a website URL.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/analyze/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        website: clean,
      }),
      cache: "no-store",
    }
  );

  return parseResponse<AuditResult>(response);
}

export async function getAIInsights(
  audit: AuditResult
): Promise<AIInsightsResponse> {
  if (!audit) {
    throw new Error(
      "An audit result is required before generating AI insights."
    );
  }

  const response = await fetch(
    `${API_BASE_URL}/api/ai-insights/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        audit,
        audit_id: audit.audit_id, // <--- Passing database ID back for storage
      }),
      cache: "no-store",
    }
  );

  return parseResponse<AIInsightsResponse>(
    response
  );
}

export async function checkBackendHealth() {
  const response = await fetch(
    `${API_BASE_URL}/api/health/`,
    {
      cache: "no-store",
    }
  );

  return parseResponse(response);
}