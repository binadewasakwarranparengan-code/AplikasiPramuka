import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// ============================================================
// MASTER: PANGKALAN / GUGUS DEPAN
// ============================================================
export const pangkalanGudep = sqliteTable("pangkalan_gudep", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nomorGudep: text("nomor_gudep"),
  namaPangkalan: text("nama_pangkalan").notNull(),
  jenjangSatuan: text("jenjang_satuan").notNull(), // SD/MI, SMP/MTs, SMA/SMK/MA, Kwarran, dll
  desaKelurahan: text("desa_kelurahan"),
  createdAt: text("created_at").default(sql`(datetime('now','localtime'))`),
  updatedAt: text("updated_at").default(sql`(datetime('now','localtime'))`),
});

// ============================================================
// USERS / AKUN
// ============================================================
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  namaTampilan: text("nama_tampilan").notNull(),
  role: text("role").notNull().default("operator_gudep"), // admin_kwarran | operator_gudep | viewer
  gudepId: integer("gudep_id").references(() => pangkalanGudep.id),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").default(sql`(datetime('now','localtime'))`),
  updatedAt: text("updated_at").default(sql`(datetime('now','localtime'))`),
});

// ============================================================
// ANGGOTA DEWASA
// ============================================================
export const anggotaDewasa = sqliteTable("anggota_dewasa", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gudepId: integer("gudep_id")
    .notNull()
    .references(() => pangkalanGudep.id),
  nta: text("nta"),
  nik: text("nik"),
  namaLengkap: text("nama_lengkap").notNull(),
  jenisKelamin: text("jenis_kelamin").notNull(), // L | P
  tempatLahir: text("tempat_lahir"),
  tanggalLahir: text("tanggal_lahir"), // YYYY-MM-DD
  noHp: text("no_hp"),
  alamat: text("alamat"),
  jabatanKepramukaan: text("jabatan_kepramukaan").notNull(),
  // Pembina | Pembantu Pembina | Andalan Ranting | Mabigus | Pelatih | Instruktur
  golonganBinaan: text("golongan_binaan"),
  // Siaga | Penggalang | Penegak | Pandega | Kwarran
  jenjangKursus: text("jenjang_kursus").default("Non-Kursus"),
  // Non-Kursus | KMD | KML | KPD | KPL | Orientasi
  tahunKursus: integer("tahun_kursus"),
  statusAktif: text("status_aktif").notNull().default("aktif"), // aktif | nonaktif
  statusVerifikasi: text("status_verifikasi").notNull().default("draft"),
  // draft | pending | verified | revisi
  catatan: text("catatan"),
  createdBy: integer("created_by").references(() => users.id),
  updatedBy: integer("updated_by").references(() => users.id),
  createdAt: text("created_at").default(sql`(datetime('now','localtime'))`),
  updatedAt: text("updated_at").default(sql`(datetime('now','localtime'))`),
});

// ============================================================
// TYPES
// ============================================================
export type PangkalanGudep = typeof pangkalanGudep.$inferSelect;
export type NewPangkalanGudep = typeof pangkalanGudep.$inferInsert;
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type AnggotaDewasa = typeof anggotaDewasa.$inferSelect;
export type NewAnggotaDewasa = typeof anggotaDewasa.$inferInsert;
