import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import bcrypt from "bcryptjs";
import * as schema from "./schema";
import path from "path";

const DB_PATH = "./pramuka.db";
const resolvedPath = path.join(process.cwd(), DB_PATH);
const sqlite = new Database(resolvedPath);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");
const db = drizzle(sqlite, { schema });

async function seed() {
  console.log("🌱 Memulai seed database...");

  // Buat tabel jika belum ada
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS pangkalan_gudep (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nomor_gudep TEXT,
      nama_pangkalan TEXT NOT NULL,
      jenjang_satuan TEXT NOT NULL,
      desa_kelurahan TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      nama_tampilan TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'operator_gudep',
      gudep_id INTEGER REFERENCES pangkalan_gudep(id),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS anggota_dewasa (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      gudep_id INTEGER NOT NULL REFERENCES pangkalan_gudep(id),
      nta TEXT,
      nik TEXT,
      nama_lengkap TEXT NOT NULL,
      jenis_kelamin TEXT NOT NULL,
      tempat_lahir TEXT,
      tanggal_lahir TEXT,
      no_hp TEXT,
      alamat TEXT,
      jabatan_kepramukaan TEXT NOT NULL,
      golongan_binaan TEXT,
      jenjang_kursus TEXT DEFAULT 'Non-Kursus',
      tahun_kursus INTEGER,
      status_aktif TEXT NOT NULL DEFAULT 'aktif',
      status_verifikasi TEXT NOT NULL DEFAULT 'draft',
      catatan TEXT,
      created_by INTEGER REFERENCES users(id),
      updated_by INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );
  `);

  // Seed pangkalan/gudep
  const gudeps = [
    { nomorGudep: "01.001", namaPangkalan: "SDN Parengan 1", jenjangSatuan: "SD/MI", desaKelurahan: "Parengan" },
    { nomorGudep: "01.002", namaPangkalan: "SDN Parengan 2", jenjangSatuan: "SD/MI", desaKelurahan: "Parengan" },
    { nomorGudep: "02.001", namaPangkalan: "SMPN 1 Parengan", jenjangSatuan: "SMP/MTs", desaKelurahan: "Parengan" },
    { nomorGudep: "02.002", namaPangkalan: "MTs Nurul Huda", jenjangSatuan: "SMP/MTs", desaKelurahan: "Ngasem" },
    { nomorGudep: "03.001", namaPangkalan: "SMAN 1 Parengan", jenjangSatuan: "SMA/SMK/MA", desaKelurahan: "Parengan" },
    { nomorGudep: "00.000", namaPangkalan: "Kwarran Parengan", jenjangSatuan: "Kwarran", desaKelurahan: "Parengan" },
  ];

  for (const g of gudeps) {
    db.insert(schema.pangkalanGudep).values(g).onConflictDoNothing().run();
  }
  console.log("✅ Gugus depan berhasil dibuat");

  // Seed admin
  const passwordHash = await bcrypt.hash("admin123", 10);
  db.insert(schema.users)
    .values({
      email: "admin@kwarranparengan.id",
      passwordHash,
      namaTampilan: "Admin Kwarran",
      role: "admin_kwarran",
      gudepId: null,
    })
    .onConflictDoNothing()
    .run();

  // Seed operator gudep
  const opHash = await bcrypt.hash("operator123", 10);
  db.insert(schema.users)
    .values({
      email: "operator@smpn1parengan.id",
      passwordHash: opHash,
      namaTampilan: "Operator SMPN 1 Parengan",
      role: "operator_gudep",
      gudepId: 3,
    })
    .onConflictDoNothing()
    .run();

  console.log("✅ User berhasil dibuat");
  console.log("   📧 admin@kwarranparengan.id / admin123");
  console.log("   📧 operator@smpn1parengan.id / operator123");

  // Seed contoh anggota dewasa
  const anggotaContoh = [
    {
      gudepId: 1, namaLengkap: "Siti Rahayu, S.Pd", jenisKelamin: "P",
      tempatLahir: "Tuban", tanggalLahir: "1985-03-15", noHp: "081234567890",
      jabatanKepramukaan: "Pembina", golonganBinaan: "Siaga",
      jenjangKursus: "KMD", tahunKursus: 2019, statusAktif: "aktif", statusVerifikasi: "verified",
    },
    {
      gudepId: 1, namaLengkap: "Budi Santoso", jenisKelamin: "L",
      tempatLahir: "Tuban", tanggalLahir: "1990-07-22", noHp: "082345678901",
      jabatanKepramukaan: "Pembantu Pembina", golonganBinaan: "Siaga",
      jenjangKursus: "Non-Kursus", statusAktif: "aktif", statusVerifikasi: "draft",
    },
    {
      gudepId: 3, namaLengkap: "Drs. Ahmad Fauzi", jenisKelamin: "L",
      tempatLahir: "Bojonegoro", tanggalLahir: "1978-11-30", noHp: "083456789012",
      jabatanKepramukaan: "Pembina", golonganBinaan: "Penggalang",
      jenjangKursus: "KML", tahunKursus: 2020, statusAktif: "aktif", statusVerifikasi: "verified",
    },
    {
      gudepId: 3, namaLengkap: "Nur Aini, S.Pd", jenisKelamin: "P",
      tempatLahir: "Tuban", tanggalLahir: "1992-05-10", noHp: "084567890123",
      jabatanKepramukaan: "Pembantu Pembina", golonganBinaan: "Penggalang",
      jenjangKursus: "KMD", tahunKursus: 2021, statusAktif: "aktif", statusVerifikasi: "pending",
    },
    {
      gudepId: 6, namaLengkap: "H. Soetrisno", jenisKelamin: "L",
      tempatLahir: "Tuban", tanggalLahir: "1965-01-05", noHp: "085678901234",
      jabatanKepramukaan: "Andalan Ranting", golonganBinaan: "Kwarran",
      jenjangKursus: "KPL", tahunKursus: 2010, statusAktif: "aktif", statusVerifikasi: "verified",
    },
  ];

  for (const a of anggotaContoh) {
    db.insert(schema.anggotaDewasa).values(a).run();
  }
  console.log("✅ Contoh anggota dewasa berhasil dibuat");
  console.log("\n🎉 Seed selesai! Jalankan: npm run dev");
}

seed().catch(console.error).finally(() => sqlite.close());
