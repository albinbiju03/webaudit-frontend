import type { AuditResult, AIInsightsResponse } from "@/lib/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";
const REQUEST_TIMEOUT_MS = 60000;

async function parseResponse<T = any>(response: Response): Promise<T> {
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
  website: string,
  bypassCache = false
): Promise<AuditResult> {
  const clean = website.trim();

  if (!clean) {
    throw new Error("Please enter a website URL.");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const endpoint = bypassCache
      ? `${API_BASE_URL}/api/analyze/?nocache=1`
      : `${API_BASE_URL}/api/analyze/`;

    console.log("Fetching API at:", endpoint); // <-- Add this to debug

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        website: clean,
      }),
      cache: "no-store",
      signal: controller.signal,
    });

    return parseResponse<AuditResult>(response);
  } catch (error: any) {
    if (error.name === "AbortError") {
      throw new Error(
        "The website scan took too long to complete. Please try again."
      );
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function getAIInsights(
  audit: AuditResult
): Promise<AIInsightsResponse> {
  if (!audit) {
    throw new Error("An audit result is required before generating AI insights.");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}/api/ai-insights/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        audit,
        audit_id: audit.audit_id,
      }),
      cache: "no-store",
      signal: controller.signal,
    });

    return parseResponse<AIInsightsResponse>(response);
  } catch (error: any) {
    if (error.name === "AbortError") {
      throw new Error(
        "Google Gemini took too long to generate the AI plan. Please try again."
      );
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function checkBackendHealth() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(`${API_BASE_URL}/api/health/`, {
      cache: "no-store",
      signal: controller.signal,
    });
    return parseResponse(response);
  } finally {
    clearTimeout(timeoutId);
  }
}