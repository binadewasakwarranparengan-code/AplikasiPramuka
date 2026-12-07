// Script ini dijalankan manual, bukan oleh Next.js build
// Gunakan: npx tsx src/lib/db/migrate.ts
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import path from "path";

async function runMigrate() {
  const connectionString = process.env.DATABASE_URL!;
  const client = postgres(connectionString, { max: 1 });
  const db = drizzle(client);
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  console.log("Migrasi selesai");
  await client.end();
}

runMigrate().catch((e) => {
  console.error(e);
  process.exit(1);
});
