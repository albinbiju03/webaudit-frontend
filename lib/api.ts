const API_BASE_URL = "https://webaudit-backend.onrender.com";
const REQUEST_TIMEOUT_MS = 45000;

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
): Promise<any> {
  const clean = website.trim();

  if (!clean) {
    throw new Error("Please enter a website URL.");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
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
        signal: controller.signal,
      }
    );

    return parseResponse(response);
  } catch (error: any) {
    if (error.name === "AbortError") {
      throw new Error("The website scan took too long to complete. Please try again.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function getAIInsights(
  audit: any
): Promise<any> {
  if (!audit) {
    throw new Error(
      "An audit result is required before generating AI insights."
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/ai-insights/`,
      {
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
      }
    );

    return parseResponse(response);
  } catch (error: any) {
    if (error.name === "AbortError") {
      throw new Error("Google Gemini took too long to generate the AI plan. Please try again.");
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
    const response = await fetch(
      `${API_BASE_URL}/api/health/`,
      {
        cache: "no-store",
        signal: controller.signal,
      }
    );

    return parseResponse(response);
  } finally {
    clearTimeout(timeoutId);
  }
}