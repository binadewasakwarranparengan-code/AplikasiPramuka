import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";
import path from "path";

const DB_PATH = process.env.DATABASE_URL ?? "./pramuka.db";
const url = DB_PATH.startsWith("file:") ? DB_PATH : `file:${path.resolve(DB_PATH)}`;

const client = createClient({ url });

export const db = drizzle(client, { schema });
export type DB = typeof db;
