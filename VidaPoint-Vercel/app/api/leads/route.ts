import { recordCallback } from "./calendar";

const intake = "https://vidapoint-coverage.julianyepesosorio69.chatgpt.site/api/leads";
const bodyLimit = 4096;
const headers = { "Cache-Control": "no-store" };

function failure(status: number, error: string) {
  return Response.json({ error }, { status, headers });
}

export async function POST(request: Request) {
  const url = new URL(request.url);
  const host = request.headers.get("host") || url.host;
  const protocol = process.env.VERCEL ? "https:" : url.protocol;
  const origin = request.headers.get("origin");
  if (origin && origin !== protocol + "//" + host) {
    return failure(403, "Open the form on the VidaPoint website.");
  }
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return failure(415, "Use the VidaPoint request form.");
  }

  const reader = request.body?.getReader();
  if (!reader) return failure(400, "Please check your form.");
  const body = new Uint8Array(bodyLimit);
  let length = 0;

  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      if (length + chunk.value.length > bodyLimit) {
        await reader.cancel();
        return failure(413, "This request is too large.");
      }
      body.set(chunk.value, length);
      length += chunk.value.length;
    }

    const upstream = await fetch(intake, {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: body.subarray(0, length),
      signal: AbortSignal.timeout(25000),
    });
    if (!upstream.headers.get("content-type")?.includes("application/json")) {
      return failure(503, "We couldn’t confirm your request. Please try again.");
    }
    const receipt = await upstream.json();
    if (!upstream.ok) return failure(upstream.status, receipt.error || "Please try again.");
    if (receipt.ok !== true) return failure(503, "We couldn’t confirm your request. Please try again.");
    try {
      await recordCallback(JSON.parse(new TextDecoder().decode(body.subarray(0, length))));
    } catch {
      return failure(503, "We received your details. Please submit again to save your preferred time.");
    }
    return Response.json({ ok: true, replay: receipt.replay === true }, { status: upstream.status, headers });
  } catch {
    return failure(503, "We couldn’t confirm receipt. Retry using this form, or call (754) 217-6986.");
  }
}
