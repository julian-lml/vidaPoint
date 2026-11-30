const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
export const origin = new URL(process.env.SITE_URL || (host ? "https://" + host : "http://localhost:3000")).origin;
