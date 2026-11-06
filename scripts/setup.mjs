import postgres from "postgres";
import { randomBytes, scryptSync } from "node:crypto";
import { writeFileSync, existsSync, readFileSync } from "node:fs";
const sql = postgres(process.env.DATABASE_URL, {
  ssl: "require",
  prepare: false,
});
await sql.begin(async (tx) => {
  await tx`create table if not exists aavak_officers (username text primary key, salt text not null, password_hash text not null)`;
  await tx`create table if not exists aavak_sessions (token_hash text primary key, username text references aavak_officers(username), expires_at timestamptz not null)`;
  await tx`create table if not exists aavak_cases (id text primary key, payload jsonb not null, version integer not null default 0)`;
  await tx`create table if not exists aavak_ai (cache_key text primary key, result jsonb, created_at timestamptz not null default now())`;
  await tx`create table if not exists aavak_login_attempts (id text primary key, attempts integer not null default 0, started_at timestamptz not null default now())`;
  for (const table of [
    "aavak_officers",
    "aavak_sessions",
    "aavak_cases",
    "aavak_ai",
    "aavak_login_attempts",
  ]) {
    await tx.unsafe("alter table " + table + " enable row level security");
    await tx.unsafe("revoke all on " + table + " from anon, authenticated");
  }
  const file = ".demo-credentials.json";
  let credentials;
  if (existsSync(file)) credentials = JSON.parse(readFileSync(file, "utf8"));
  else {
    credentials = {
      username: "reviewer",
      password: randomBytes(18).toString("base64url"),
    };
    writeFileSync(file, JSON.stringify(credentials, null, 2), { mode: 0o600 });
  }
  const salt = randomBytes(16).toString("hex");
  await tx`insert into aavak_officers values (${credentials.username},${salt},${scryptSync(credentials.password, salt, 64).toString("hex")}) on conflict (username) do nothing`;
});
await sql.end();
console.log(
  "Database ready. Reviewer credentials are in .demo-credentials.json.",
);
