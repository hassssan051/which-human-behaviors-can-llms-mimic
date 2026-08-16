import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

let singleton: ReturnType<typeof drizzle<typeof schema>> | undefined;

export function database() {
  if (singleton) return singleton;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required for collected study routes");
  const client = postgres(url, { prepare: false, max: 5 });
  singleton = drizzle(client, { schema });
  return singleton;
}
