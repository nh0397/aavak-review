import { database } from "../../../lib/db";
import { officer, sameOrigin } from "../../../lib/auth";
import { initialCases, outcomes, stages } from "../../../lib/demo";
import { memoryCases, memoryMode, updateMemoryCase } from "../../../lib/memory";

export async function GET() {
  if (!(await officer())) return Response.json({}, { status: 401 });
  if (memoryMode())
    return Response.json(memoryCases().sort((a, b) =>
      Number(b.status === "બાકી") - Number(a.status === "બાકી") || b.age - a.age));
  const sql = database();
  for (const item of initialCases)
    await sql`insert into aavak_cases (id,payload) values (${item.id},${sql.json(item)}) on conflict do nothing`;
  const rows = await sql`select payload,version from aavak_cases order by id`;
  return Response.json(
    rows.map((row) => ({ ...row.payload, version: row.version })),
  );
}
export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return Response.json({}, { status: 403 });
  const user = await officer();
  if (!user) return Response.json({}, { status: 401 });
  const body = await request.json().catch(() => ({}));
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
    return Response.json(result, { status: "error" in result ? 409 : 200 });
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
  return Response.json(result, { status: result.error ? 409 : 200 });
}
