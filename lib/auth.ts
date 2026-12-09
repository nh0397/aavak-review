import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { database } from "./db";
import { DEMO_USERNAME, MEMORY_SESSION, memoryMode } from "./memory";

export async function officer() {
  const token = (await cookies()).get("aavak-session")?.value;
  if (!token) return null;
  if (memoryMode()) return token === MEMORY_SESSION ? DEMO_USERNAME : null;
  const rows =
    await database()`select username from aavak_sessions where token_hash = ${createHash("sha256").update(token).digest("hex")} and expires_at > now()`;
  return rows[0]?.username as string | undefined;
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}
