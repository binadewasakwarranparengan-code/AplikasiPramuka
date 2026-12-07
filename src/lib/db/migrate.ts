import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import path from "path";

const DB_PATH = process.env.DATABASE_URL ?? "./pramuka.db";
const url = DB_PATH.startsWith("file:") ? DB_PATH : `file:${path.resolve(DB_PATH)}`;

const client = createClient({ url });
const db = drizzle(client);

await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
console.log("✅ Migrasi selesai");
await client.close();
