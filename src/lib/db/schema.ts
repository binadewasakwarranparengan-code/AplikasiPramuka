import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// ============================================================
// MASTER: PANGKALAN / GUGUS DEPAN
// ============================================================
export const pangkalanGudep = pgTable("pangkalan_gudep", {
  id: serial("id").primaryKey(),
  nomorGudep: text("nomor_gudep"),
  namaPangkalan: text("nama_pangkalan").notNull(),
  jenjangSatuan: text("jenjang_satuan").notNull(),
  desaKelurahan: text("desa_kelurahan"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================
// USERS / AKUN
// ============================================================
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  namaTampilan: text("nama_tampilan").notNull(),
  role: text("role").notNull().default("operator_gudep"),
  gudepId: integer("gudep_id").references(() => pangkalanGudep.id),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================
// ANGGOTA DEWASA
// ============================================================
export const anggotaDewasa = pgTable("anggota_dewasa", {
  id: serial("id").primaryKey(),
  gudepId: integer("gudep_id")
    .notNull()
    .references(() => pangkalanGudep.id),
  nta: text("nta"),
  nik: text("nik"),
  namaLengkap: text("nama_lengkap").notNull(),
  jenisKelamin: text("jenis_kelamin").notNull(),
  tempatLahir: text("tempat_lahir"),
  tanggalLahir: text("tanggal_lahir"),
  noHp: text("no_hp"),
  alamat: text("alamat"),
  jabatanKepramukaan: text("jabatan_kepramukaan").notNull(),
  golonganBinaan: text("golongan_binaan"),
  jenjangKursus: text("jenjang_kursus").default("Non-Kursus"),
  tahunKursus: integer("tahun_kursus"),
  statusAktif: text("status_aktif").notNull().default("aktif"),
  statusVerifikasi: text("status_verifikasi").notNull().default("draft"),
  catatan: text("catatan"),
  createdBy: integer("created_by").references(() => users.id),
  updatedBy: integer("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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
