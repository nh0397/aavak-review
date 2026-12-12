import { database } from "../../../lib/db";
import { officer, sameOrigin } from "../../../lib/auth";
import { initialCases, outcomes, stages } from "../../../lib/demo";
import { memoryCases, memoryMode, updateMemoryCase } from "../../../lib/memory";
import { localizeCase, localizeCases, parseLang } from "../../../lib/localize";

// Accept canonical Gujarati outcomes and language-neutral status codes.
const outcomeByCode: Record<string, string> = { approved: "મંજૂર", rejected: "નામંજૂર", returned: "પરત મોકલેલ" };

export async function GET(request: Request) {
  const lang = parseLang(new URL(request.url).searchParams.get("lang"));
  if (!(await officer())) return Response.json({}, { status: 401 });
  if (memoryMode())
    return Response.json(localizeCases(memoryCases().sort((a, b) =>
      Number(b.status === "બાકી") - Number(a.status === "બાકી") || b.age - a.age), lang));
  const sql = database();
  for (const item of initialCases)
    await sql`insert into aavak_cases (id,payload) values (${item.id},${sql.json(item)}) on conflict do nothing`;
  const rows = await sql`select payload,version from aavak_cases order by id`;
  return Response.json(
    localizeCases(rows.map((row) => ({ ...row.payload, version: row.version })), lang),
  );
}
export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return Response.json({}, { status: 403 });
  const user = await officer();
  if (!user) return Response.json({}, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const lang = parseLang(body.lang);
  if (typeof body.status === "string" && outcomeByCode[body.status])
    body.status = outcomeByCode[body.status];
  if (
    typeof body.id !== "string" ||
    typeof body.note !== "string" ||
    body.note.length > 8000 ||
    !Number.isInteger(body.version)
  )
    return Response.json({}, { status: 400 });
  if (memoryMode()) {
    const result = updateMemoryCase(body.id, (item) => {
      if (item.version !== body.version) return "conflict";
      if (item.status !== "બાકી") return "closed";
      let event = "નોંધ સાચવી";
      if (body.action === "advance") {
        if (item.stage >= 2 || !body.note.trim()) return "invalid";
        event = stages[item.stage] + " પૂર્ણ";
        item.stage += 1;
      } else if (body.action === "decide") {
        if (!outcomes.includes(body.status) || !body.note.trim() ||
            (body.status !== "પરત મોકલેલ" && item.stage !== 2)) return "invalid";
        item.status = body.status;
        event = body.status;
      } else if (body.action !== "save") return "invalid";
      item.note = body.note;
      item.history = [...item.history, { text: event + " — " + body.note.trim(), time: new Date().toISOString(), actor: user } as never];
      return null;
    });
    return Response.json("error" in result ? result : localizeCase(result, lang), { status: "error" in result ? 409 : 200 });
  }
  const result = await database().begin(async (sql) => {
    const [row] =
      await sql`select * from aavak_cases where id = ${body.id} for update`;
    if (!row || row.version !== body.version) return { error: "conflict" };
    const item = row.payload;
    if (item.status !== "બાકી") return { error: "closed" };
    const next = { ...item, note: body.note };
    let event = "નોંધ સાચવી";
    if (body.action === "advance") {
      if (item.stage >= 2 || !body.note.trim()) return { error: "invalid" };
      next.stage += 1;
      event = stages[item.stage] + " પૂર્ણ";
    } else if (body.action === "decide") {
      if (
        !outcomes.includes(body.status) ||
        !body.note.trim() ||
        (body.status !== "પરત મોકલેલ" && item.stage !== 2)
      )
        return { error: "invalid" };
      next.status = body.status;
      event = body.status;
    } else if (body.action !== "save") return { error: "invalid" };
    next.history = [
      ...item.history,
      {
        text: event + " — " + body.note.trim(),
        time: new Date().toISOString(),
        actor: user,
      },
    ];
    await sql`update aavak_cases set payload=${sql.json(next)},version=version+1 where id=${body.id}`;
    return { ...next, version: row.version + 1 };
  });
  return Response.json(result.error ? result : localizeCase(result, lang), { status: result.error ? 409 : 200 });
}
