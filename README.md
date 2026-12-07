# Sistem Pendataan Anggota Pramuka Dewasa
## Kwartir Ranting Parengan, Kabupaten Tuban

---

## 🚀 Cara Menjalankan Aplikasi

### Prasyarat
- Node.js sudah terinstall (`C:\Program Files\nodejs`)

### Langkah 1 — Jalankan Dev Server

Klik dua kali file: `C:\Users\User\Downloads\run-dev.bat`

Atau dari terminal di folder proyek:
```
"C:\Program Files\nodejs\node.exe" node_modules\next\dist\bin\next dev
```

Buka browser: **http://localhost:3000**

---

## 🔑 Akun Login

| Email | Password | Role |
|---|---|---|
| admin@kwarranparengan.id | admin123 | Admin Kwarran |
| operator@smpn1parengan.id | operator123 | Operator Gudep |

---

## 📋 Fitur Aplikasi

### Admin Kwarran
- **Dasbor** — statistik total anggota, per jabatan, per gudep
- **Data Anggota** — lihat, tambah, edit, hapus seluruh anggota
- **Filter & Ekspor** — filter per gudep/jabatan/golongan, ekspor Excel
- **Gugus Depan** — kelola master data pangkalan/gudep
- **Kelola Pengguna** — tambah/nonaktifkan akun operator

### Operator Gudep
- Tambah & edit data anggota di gudep sendiri
- Ekspor data gudepnya sendiri

### Viewer
- Lihat dasbor dan data (read-only)

---

## 🗂️ Struktur Proyek

```
pramuka-kwarran-parengan/
├── src/
│   ├── app/
│   │   ├── (auth)/login/        # Halaman login
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/       # Dasbor utama
│   │   │   ├── anggota/         # CRUD anggota dewasa
│   │   │   ├── gudep/           # Manajemen gugus depan
│   │   │   └── users/           # Kelola pengguna
│   │   └── api/                 # REST API endpoints
│   ├── components/
│   │   ├── layout/              # Sidebar, DashboardLayout
│   │   └── ui/                  # AnggotaForm
│   ├── lib/
│   │   ├── db/                  # Schema Drizzle ORM + koneksi
│   │   ├── auth.ts              # JWT session
│   │   └── utils.ts             # Helper, konstanta
│   └── types/                   # TypeScript types
├── seed.cjs                     # Script seed database
├── pramuka.db                   # Database SQLite (otomatis dibuat)
├── next.config.js
└── .env.local                   # Konfigurasi environment
```

---

## 🔄 Migrasi ke Supabase (Fase 2)

1. Buat project di https://supabase.com
2. Salin connection string PostgreSQL
3. Update `.env.local`:
   ```
   DATABASE_URL=postgresql://user:pass@host:5432/db
   ```
4. Update `src/lib/db/index.ts` untuk pakai driver PostgreSQL
5. Deploy ke Vercel dengan environment variables yang sama

---

## 📦 Stack Teknologi

| Komponen | Package |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database | SQLite via @libsql/client |
| ORM | Drizzle ORM |
| Auth | JWT (jose) + bcryptjs |
| UI | Tailwind CSS |
| Export | xlsx (Excel) |
| Deploy | Vercel (siap) |
