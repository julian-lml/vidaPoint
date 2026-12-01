import { createSign } from "node:crypto";

const tokenUrl = "https://oauth2.googleapis.com/token";

// Called only after the CRM has accepted the request. The UUID also identifies
// the Calendar event, so retrying a partially completed request is safe.
export async function recordCallback(lead: {
  appointment?: string; requestId: string; firstName: string; lastName: string;
}) {
  if (!lead.appointment || process.env.CALENDAR_SYNC_ENABLED !== "true") return;
  const calendar = process.env.GOOGLE_CALENDAR_ID?.trim();
  const key = process.env.GOOGLE_PRIVATE_KEY?.trim().replace(/^"|"[,]?$/g, "").replace(/\\n/g, "\n");
  const email = process.env.GOOGLE_CLIENT_EMAIL?.trim().replace(/^"|"[,]?$/g, "");
  const minutes = Number(process.env.CALLBACK_MINUTES || 15);
  if (!calendar || !key || !email || !Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
    throw new Error("Calendar configuration incomplete");
  }
  const now = Math.floor(Date.now() / 1000);
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const claim = encode({ alg: "RS256", typ: "JWT" }) + "." + encode({
    iss: email, aud: tokenUrl, scope: "https://www.googleapis.com/auth/calendar.events",
    iat: now, exp: now + 3600,
  });
  let signature: string;
  try {
    signature = createSign("RSA-SHA256").update(claim).sign(key, "base64url");
  } catch {
    console.error("Calendar sync: invalid private key format");
    throw new Error("Calendar signing failed");
  }
  const auth = await fetch(tokenUrl, {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(8000),
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: claim + "." + signature }),
  });
  if (!auth.ok) {
    const error = (await auth.json().catch(() => ({}))).error;
    console.error("Calendar sync: authorization", auth.status, ["invalid_grant", "invalid_client", "unauthorized_client"].includes(error) ? error : "rejected");
    throw new Error("Calendar authorization failed");
  }
  const { access_token } = await auth.json();
  const start = new Date(lead.appointment);
  const result = await fetch("https://www.googleapis.com/calendar/v3/calendars/" + encodeURIComponent(calendar) + "/events?sendUpdates=none", {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(8000),
    headers: { Authorization: "Bearer " + access_token, "Content-Type": "application/json" },
    body: JSON.stringify({
      id: lead.requestId.replaceAll("-", ""), visibility: "private", status: "tentative",
      summary: "VidaPoint callback — " + lead.firstName + " " + lead.lastName,
      start: { dateTime: start.toISOString() },
      end: { dateTime: new Date(start.getTime() + minutes * 60000).toISOString() },
    }),
  });
  if (!result.ok && result.status !== 409) {
    const error = (await result.json().catch(() => ({}))).error?.errors?.[0]?.reason;
    console.error("Calendar sync: event insertion", result.status, ["notFound", "forbidden", "accessNotConfigured", "requiredAccessLevel", "rateLimitExceeded"].includes(error) ? error : "rejected");
    throw new Error("Calendar write failed");
  }
}
