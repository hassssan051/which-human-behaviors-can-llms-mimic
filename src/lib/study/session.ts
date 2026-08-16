import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";

const COOKIE_NAME = "human-study-session";

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET must contain at least 32 characters");
  return new TextEncoder().encode(value);
}

export function hashAccessCode(code: string) {
  const pepper = process.env.CODE_PEPPER;
  if (!pepper || pepper.length < 16) throw new Error("CODE_PEPPER must contain at least 16 characters");
  return createHash("sha256").update(`${pepper}:${code.trim().toUpperCase()}`).digest("hex");
}

export async function setParticipantSession(participantId: string, cohortId: string) {
  const token = await new SignJWT({ participantId, cohortId, role: "participant" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(secret());
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function participantSession() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    if (payload.role !== "participant" || typeof payload.participantId !== "string" || typeof payload.cohortId !== "string") return null;
    return { participantId: payload.participantId, cohortId: payload.cohortId };
  } catch {
    return null;
  }
}

export async function clearParticipantSession() {
  (await cookies()).delete(COOKIE_NAME);
}
