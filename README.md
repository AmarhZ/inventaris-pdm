# Aset Lazismu PDM Banyumas (Next.js + Neon + Vercel)

## Menjalankan lokal
1. Buat project di https://console.neon.tech, salin *pooled connection string*.
2. Buka **SQL Editor** di Neon, tempel isi `schema.sql`, jalankan.
3. `cp .env.example .env.local`, isi `DATABASE_URL`, `AUTH_SECRET`, dan `AUTH_USERS`. Hash password dibuat dengan `npm run hash -- "passwordmu"` (satu hash per akun). Di Vercel, tempel nilai JSON `AUTH_USERS` apa adanya (tanpa tanda kutip luar).
4. `npm install`, lalu `npm run seed` (hanya untuk data barang contoh; login tidak memakai tabel `users` lagi).
5. `npm run dev`, buka http://localhost:3000.

## Deploy ke Vercel
Push ke GitHub, import di Vercel, isi env `DATABASE_URL` dan `AUTH_SECRET`, lalu Deploy.

## Catatan migrasi dari PHP
- Hash di `database.sql` lama ternyata hash untuk `password`, bukan `admin123`. Seed baru memakai `admin123`.
- Vercel tidak punya disk permanen: foto profil nanti memakai Vercel Blob, QR dibuat langsung di browser (tanpa file PNG).
- Query laporan lama memakai string SQL langsung (rawan SQL injection); versi baru memakai parameter.
