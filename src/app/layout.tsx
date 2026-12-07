import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pramuka Kwarran Parengan",
  description: "Sistem Pendataan Anggota Dewasa Kwartir Ranting Parengan, Kabupaten Tuban",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
