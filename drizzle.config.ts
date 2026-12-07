import type { Config } from "drizzle-kit";
import path from "path";

const DB_PATH = process.env.DATABASE_URL ?? "./pramuka.db";
const url = DB_PATH.startsWith("file:") ? DB_PATH : `file:${path.resolve(DB_PATH)}`;

export default {
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "turso",
  dbCredentials: { url },
} satisfies Config;
