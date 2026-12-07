import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set");
}

// Konfigurasi khusus untuk Supabase Transaction Pooler (port 6543)
const client = postgres(connectionString, {
  prepare: false,      // Wajib untuk Supabase transaction pooler
  max: 1,              // Batasi koneksi untuk serverless
  idle_timeout: 20,
  connect_timeout: 10,
});

export const db = drizzle(client, { schema });
export type DB = typeof db;
