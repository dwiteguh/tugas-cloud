# Kebab Bang Akbar — Katalog Produk UMKM

Aplikasi web katalog produk UMKM sederhana bertema kedai kebab yang dibangun menggunakan **Next.js (App Router)** dan **PostgreSQL** (Neon / Supabase dari Vercel Marketplace), dibuat untuk memenuhi **Tugas Individu Cloud Computing: Deploy Aplikasi Web di PaaS Vercel**.

## Identitas Mahasiswa
- **Nama**: Moch Dwi Teguh Akbar Rusdianto
- **NIM**: 241011700428
- **Mata Kuliah**: Cloud Computing (Program Studi Sistem Informasi)

## Fitur Utama
- **Katalog & Form Produk (`/`)**: Menampilkan daftar produk UMKM langsung dari database Postgres dan formulir untuk menambah maupun menghapus produk.
- **Health Check (`/health`)**: Endpoint yang memeriksa koneksi aktif ke database Postgres dan mengembalikan status JSON (`status`, `database`, `productCount`, `latencyMs`, `timestamp`).
- **Konfigurasi Aman**: Kredensial database hanya dibaca dari *environment variable* (`DATABASE_URL` atau `POSTGRES_URL`) dan tidak pernah ditulis di kode atau diunggah ke GitHub.

## Menjalankan Secara Lokal
1. Salin `.env.example` menjadi `.env.local` dan isi `DATABASE_URL` Postgres Anda.
2. Instal dependensi:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
4. Buka `http://localhost:3000` dan cek `http://localhost:3000/health`.
