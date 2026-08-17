import "server-only";

export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) throw new Error("Origin validation failed");
  const originUrl = new URL(origin);
  if (originUrl.host !== host) throw new Error("Cross-origin request rejected");
  if (process.env.NODE_ENV === "production" && originUrl.protocol !== "https:") throw new Error("TLS is required in production");
}
