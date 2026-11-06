import postgres from "postgres";

const globalDb = globalThis as unknown as {
  database?: ReturnType<typeof postgres>;
};
export function database() {
  if (!process.env.DATABASE_URL) throw new Error("Database is not configured");
  globalDb.database ??= postgres(process.env.DATABASE_URL, {
    ssl: "require",
    max: 3,
    prepare: false,
    connect_timeout: 10,
    idle_timeout: 20,
  });
  return globalDb.database;
}
