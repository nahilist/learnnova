import crypto from "crypto";

const DEV_DEFAULT_SECRET = "learnnova-secure-backend-shared-secret-dev";

function getInternalSecret(): string {
  const secret =
    process.env.BACKEND_SECRET ||
    process.env.LEARNNOVA_BACKEND_SECRET ||
    process.env.INTERNAL_API_SECRET ||
    "";

  if (process.env.NODE_ENV === "production") {
    if (!secret || secret === DEV_DEFAULT_SECRET) {
      throw new Error(
        "BACKEND_SECRET (or INTERNAL_API_SECRET) must be set to a strong secret in production."
      );
    }
    return secret;
  }

  return secret || DEV_DEFAULT_SECRET;
}
/**
 * Generates HMAC signature and timestamp headers for Next.js -> FastAPI communication.
 */
export function createInternalBackendHeaders(
  userId: string,
  email?: string
): Record<string, string> {
  const timestamp = Math.floor(Date.now() / 1000);
  const secret = getInternalSecret();
  const payload = `${userId}:${timestamp}`;
  const signature = crypto.createHmac("sha256", secret).update(payload).digest("hex");

  return {
    "X-User-Id": userId,
    "X-User-Email": email || "",
    "X-Timestamp": timestamp.toString(),
    "X-Signature": signature,
  };
}
