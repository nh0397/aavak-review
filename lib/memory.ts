import { initialCases, type Case } from "./demo";

/**
 * Zero-provisioning demo mode, used when DATABASE_URL is not configured, or
 * when AAVAK_DEMO_MODE=1 forces it (e.g. the hosted demo while its database
 * is unavailable). Lets reviewers run and test the full workflow with no
 * Supabase or Gemini account. Otherwise Postgres is used exactly as before.
 * In-memory state resets on server restart.
 */
export const DEMO_USERNAME = "reviewer";
export const DEMO_PASSWORD = "aavak-demo-2026";
export const MEMORY_SESSION = "aavak-memory-demo-session";
const g = globalThis as unknown as { __aavakCases?: Case[] };
if (!g.__aavakCases) g.__aavakCases = structuredClone(initialCases).map((c) => ({ ...c, version: 0 }));
export const memoryMode = () =>
  process.env.AAVAK_DEMO_MODE === "1" || !process.env.DATABASE_URL;
export function memoryCases(): Case[] { return structuredClone(g.__aavakCases!); }
export function memoryCase(id: string): Case | undefined {
  const item = g.__aavakCases!.find((c) => c.id === id);
  return item ? structuredClone(item) : undefined;
}
export function updateMemoryCase(id: string, mutate: (item: Case) => string | null): Case | { error: string } {
  const item = g.__aavakCases!.find((c) => c.id === id);
  if (!item) return { error: "conflict" };
  const error = mutate(item);
  if (error) return { error };
  item.version = (item.version ?? 0) + 1;
  return structuredClone(item);
}
