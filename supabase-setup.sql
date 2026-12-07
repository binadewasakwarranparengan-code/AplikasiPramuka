-- ============================================================
-- SETUP DATABASE SUPABASE
-- Pramuka Kwarran Parengan
-- Jalankan seluruh script ini di Supabase SQL Editor
-- ============================================================

-- 1. Tabel Master Gugus Depan
CREATE TABLE IF NOT EXISTS pangkalan_gudep (
  id          SERIAL PRIMARY KEY,
  nomor_gudep TEXT,
  nama_pangkalan TEXT NOT NULL,
  jenjang_satuan TEXT NOT NULL,
  desa_kelurahan TEXT,
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);

-- 2. Tabel Users
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  nama_tampilan TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'operator_gudep',
  gudep_id      INTEGER REFERENCES pangkalan_gudep(id),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

-- 3. Tabel Anggota Dewasa
CREATE TABLE IF NOT EXISTS anggota_dewasa (
  id                   SERIAL PRIMARY KEY,
  gudep_id             INTEGER NOT NULL REFERENCES pangkalan_gudep(id),
  nta                  TEXT,
  nik                  TEXT,
  nama_lengkap         TEXT NOT NULL,
  jenis_kelamin        TEXT NOT NULL,
  tempat_lahir         TEXT,
  tanggal_lahir        TEXT,
  no_hp                TEXT,
  alamat               TEXT,
  jabatan_kepramukaan  TEXT NOT NULL,
  golongan_binaan      TEXT,
  jenjang_kursus       TEXT DEFAULT 'Non-Kursus',
  tahun_kursus         INTEGER,
  status_aktif         TEXT NOT NULL DEFAULT 'aktif',
  status_verifikasi    TEXT NOT NULL DEFAULT 'draft',
  catatan              TEXT,
  created_by           INTEGER REFERENCES users(id),
  updated_by           INTEGER REFERENCES users(id),
  created_at           TIMESTAMP DEFAULT NOW(),
  updated_at           TIMESTAMP DEFAULT NOW()
);

-- 4. Seed Data Gugus Depan
INSERT INTO pangkalan_gudep (nomor_gudep, nama_pangkalan, jenjang_satuan, desa_kelurahan) VALUES
  ('01.001', 'SDN Parengan 1',   'SD/MI',      'Parengan'),
  ('01.002', 'SDN Parengan 2',   'SD/MI',      'Parengan'),
  ('02.001', 'SMPN 1 Parengan',  'SMP/MTs',    'Parengan'),
  ('02.002', 'MTs Nurul Huda',   'SMP/MTs',    'Ngasem'),
  ('03.001', 'SMAN 1 Parengan',  'SMA/SMK/MA', 'Parengan'),
  ('00.000', 'Kwarran Parengan', 'Kwarran',    'Parengan')
ON CONFLICT DO NOTHING;

-- 5. Seed Admin (password: admin123)
INSERT INTO users (email, password_hash, nama_tampilan, role, gudep_id) VALUES
  ('admin@kwarranparengan.id',
   '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
   'Admin Kwarran', 'admin_kwarran', NULL)
ON CONFLICT (email) DO NOTHING;

-- Catatan: hash di atas adalah bcrypt dari "password"
-- Ganti password admin setelah login pertama kali
-- Atau generate hash baru dengan: https://bcrypt-generator.com (cost: 10)

-- 6. Index untuk performa query
CREATE INDEX IF NOT EXISTS idx_anggota_gudep_id   ON anggota_dewasa(gudep_id);
CREATE INDEX IF NOT EXISTS idx_anggota_status     ON anggota_dewasa(status_aktif);
CREATE INDEX IF NOT EXISTS idx_anggota_jabatan    ON anggota_dewasa(jabatan_kepramukaan);
CREATE INDEX IF NOT EXISTS idx_anggota_verifikasi ON anggota_dewasa(status_verifikasi);
CREATE INDEX IF NOT EXISTS idx_users_email        ON users(email);
