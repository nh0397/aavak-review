import { createHash } from "node:crypto";
import { reviewCase } from "../../../lib/assist.mjs";
import { officer, sameOrigin } from "../../../lib/auth";
import { database } from "../../../lib/db";
import { fallbackDraft } from "../../../lib/demo";
import { memoryCase, memoryMode } from "../../../lib/memory";
import { localizeCase, parseLang } from "../../../lib/localize";

export const maxDuration = 60;
export async function POST(request) {
  if (!sameOrigin(request)) return Response.json({}, { status: 403 });
  if (!(await officer())) return Response.json({}, { status: 401 });
  const body = await request.json().catch(() => ({}));
  if (typeof body.id !== "string") return Response.json({}, { status: 400 });
  const lang = parseLang(body.lang);
  if (memoryMode()) {
    const item = memoryCase(body.id);
    if (!item || item.version !== body.version)
      return Response.json({ error: "stale" }, { status: 409 });
    const localized = localizeCase(item, lang);
    try {
      const result = await reviewCase({ name: localized.name, annualHouseholdIncome: item.income, evidence: localized.documents, officerNote: item.note, task: "Stage " + item.stage }, lang);
      return Response.json({ ...result, version: item.version, cached: false, source: "gemini" });
    } catch {
      return Response.json({ ...fallbackDraft(localized, lang), version: item.version, cached: false });
    }
  }
  const sql = database();
  const [row] =
    await sql`select payload,version from aavak_cases where id=${body.id}`;
  if (!row || row.version !== body.version)
    return Response.json({ error: "stale" }, { status: 409 });
  const item = row.payload;
  const localized = localizeCase(item, lang);
  const input = {
    lang,
    name: localized.name,
    annualHouseholdIncome: item.income,
    evidence: localized.documents,
    officerNote: item.note,
    task: [
      "Identify gaps and a neutral follow-up question.",
      "Help organize the officer note and identify unverified evidence.",
      "Summarize evidence and unresolved questions for the officer decision. Do not recommend approval or rejection.",
    ][item.stage],
  };
  const key = createHash("sha256").update(JSON.stringify(input)).digest("hex");
  const [cached] =
    await sql`select result from aavak_ai where cache_key=${key}`;
  if (cached?.result)
    return Response.json({
      ...cached.result,
      version: row.version,
      cached: true,
    });
  const reserved = await sql`insert into aavak_ai (cache_key) values (${key})
    on conflict (cache_key) do update set created_at=now() where aavak_ai.result is null and aavak_ai.created_at < now() - interval '1 minute' returning cache_key`;
  if (!reserved.length)
    return Response.json({ error: "busy" }, { status: 429 });
  try {
    const result = await reviewCase(input, lang);
    await sql`update aavak_ai set result=${sql.json(result)} where cache_key=${key}`;
    const [latest] =
      await sql`select version from aavak_cases where id=${body.id}`;
    if (latest.version !== row.version)
      return Response.json({ error: "stale" }, { status: 409 });
    return Response.json({ ...result, version: row.version, cached: false });
  } catch {
    await sql`delete from aavak_ai where cache_key=${key} and result is null`;
    // AI must never dead-end the workflow: deterministic draft fallback.
    return Response.json({ ...fallbackDraft(localized, lang), version: row.version, cached: false });
  }
}
