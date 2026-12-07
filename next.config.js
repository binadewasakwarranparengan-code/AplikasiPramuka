/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["@libsql/client"],
  },
  images: {
    // Gambar lokal dari folder public tidak memerlukan konfigurasi domain
    // Baris ini disiapkan untuk Fase 2 jika pakai Supabase Storage
    remotePatterns: [],
  },
};

module.exports = nextConfig;
