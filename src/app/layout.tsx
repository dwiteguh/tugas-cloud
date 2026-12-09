import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kebab Bang Akbar — Katalog Produk UMKM",
  description:
    "Katalog produk UMKM Kebab Bang Akbar menggunakan Next.js, Postgres, dan Vercel PaaS.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
