import { cookies } from "next/headers";
import {
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { database } from "../../../lib/db";
import { sameOrigin } from "../../../lib/auth";
import { DEMO_PASSWORD, DEMO_USERNAME, MEMORY_SESSION, memoryMode } from "../../../lib/memory";

export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  if (
    typeof body.username !== "string" ||
    typeof body.password !== "string" ||
    body.password.length > 256
  )
    return Response.json({ error: "Invalid login" }, { status: 400 });
  if (memoryMode()) {
    if (body.username !== DEMO_USERNAME || body.password !== DEMO_PASSWORD)
      return Response.json({ error: "Invalid login" }, { status: 401 });
    (await cookies()).set("aavak-session", MEMORY_SESSION, {
      httpOnly: true, secure: process.env.NODE_ENV === "production",
      sameSite: "lax", path: "/", maxAge: 28800,
    });
    return Response.json({ ok: true, mode: "demo" });
  }
  const sql = database();
  const attempt =
    await sql`insert into aavak_login_attempts (id,attempts) values ('reviewer',1)
    on conflict(id) do update set attempts = case when aavak_login_attempts.started_at < now() - interval '5 minutes' then 1 else aavak_login_attempts.attempts + 1 end,
    started_at = case when aavak_login_attempts.started_at < now() - interval '5 minutes' then now() else aavak_login_attempts.started_at end returning attempts`;
  if (attempt[0].attempts > 20)
    return Response.json(
      { error: "Try again in five minutes" },
      { status: 429 },
    );
  const [user] =
    await sql`select * from aavak_officers where username = ${body.username}`;
  if (
    !user ||
    !timingSafeEqual(
      scryptSync(body.password, user.salt, 64),
      Buffer.from(user.password_hash, "hex"),
    )
  )
    return Response.json({ error: "Invalid login" }, { status: 401 });
  const token = randomBytes(32).toString("hex");
  await sql`insert into aavak_sessions values (${createHash("sha256").update(token).digest("hex")},${user.username},now() + interval '8 hours')`;
  (await cookies()).set("aavak-session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 28800,
  });
  return Response.json({ ok: true });
}
export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return Response.json({}, { status: 403 });
  const jar = await cookies();
  const token = jar.get("aavak-session")?.value;
  if (token && !memoryMode())
    await database()`delete from aavak_sessions where token_hash = ${createHash("sha256").update(token).digest("hex")}`;
  jar.delete("aavak-session");
  return Response.json({ ok: true });
}
