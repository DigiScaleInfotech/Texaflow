/**
 * Lightweight structured server error reporter with optional webhook forwarding
 * (set ERROR_WEBHOOK_URL in production to receive alerts on Slack/Discord/webhook).
 */
export interface ErrorReportMetadata {
  method?: string;
  path?: string;
  status?: number;
  userId?: string;
  organizationId?: string;
  [key: string]: unknown;
}

export async function reportServerError(
  context: string,
  error: unknown,
  metadata: ErrorReportMetadata = {}
): Promise<void> {
  const errObj = error instanceof Error ? error : new Error(String(error));
  const payload = {
    level: "error",
    service: "texaflow-backend",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
    context,
    message: errObj.message,
    ...metadata,
  };

  console.error("[ERROR_REPORT]", JSON.stringify(payload), errObj.stack || "");

  const webhookUrl = process.env.ERROR_WEBHOOK_URL;
  if (!webhookUrl) return;

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: `[TexaFlow ${payload.environment}] ${context}: ${payload.message} (${metadata.method || ""} ${metadata.path || ""})`,
        ...payload,
      }),
    });
  } catch (hookErr) {
    console.warn("Error webhook notification failed:", hookErr);
  }
}
