# Aset Lazismu PDM Banyumas (Next.js + Neon + Vercel)

## Menjalankan lokal
1. Buat project di https://console.neon.tech, salin *pooled connection string*.
2. Buka **SQL Editor** di Neon, tempel isi `schema.sql`, jalankan.
3. `cp .env.example .env.local`, isi `DATABASE_URL`, `AUTH_SECRET`, dan `SEED_*` (akun super admin pertama).
4. `npm install`, lalu `npm run seed` (membuat akun super admin dari `SEED_*` dan data barang contoh). Akun lain dibuat dari menu Kelola Akun.
5. `npm run dev`, buka http://localhost:3000.

## Database yang sudah dibuat dari versi lama
Jalankan `migration-004.sql` sekali di Neon SQL Editor (menambah tabel `lokasi` dan kolom lokasi di barang & mutasi). Database baru cukup memakai `schema.sql`.

## Peminjaman dan Stok Opname
Database lama: jalankan `migration-005.sql` sekali (tabel `peminjaman`, `opname`, `opname_item`).

## Label QR, KIR, dan laporan triwulan
Database lama: jalankan `migration-006.sql` sekali (kolom `penanggung_jawab` di tabel `lokasi`).

## Penyusutan, servis, dan foto barang
Database lama: jalankan `migration-007.sql` sekali (tabel `kategori_susut`, `servis`, `barang_foto`).

Foto barang disimpan di **Vercel Blob**: di dashboard Vercel buka *Storage*, buat *Blob store*, lalu hubungkan ke proyek (variabel `BLOB_READ_WRITE_TOKEN` terisi otomatis). Untuk pengembangan lokal tanpa token, foto disimpan di folder `.uploads` (tidak dipakai di produksi).

Umur ekonomis per kategori dapat diatur di *Laporan, Penyusutan, Atur Umur Ekonomis*. Angka bawaan hanya asumsi awal.

## Deploy ke Vercel
Push ke GitHub, import di Vercel, isi env `DATABASE_URL` dan `AUTH_SECRET`, lalu Deploy.

## Catatan migrasi dari PHP
- Hash di `database.sql` lama ternyata hash untuk `password`, bukan `admin123`. Seed baru memakai `admin123`.
- Vercel tidak punya disk permanen: foto profil nanti memakai Vercel Blob, QR dibuat langsung di browser (tanpa file PNG).
- Query laporan lama memakai string SQL langsung (rawan SQL injection); versi baru memakai parameter.
