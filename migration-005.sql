-- Jalankan SEKALI di Neon SQL Editor (setelah migration-004). Menambah peminjaman dan stok opname.

CREATE TABLE peminjaman (
  id SERIAL PRIMARY KEY,
  barang_id INT NOT NULL REFERENCES barang(id) ON DELETE CASCADE,
  peminjam VARCHAR(100) NOT NULL,
  jumlah INT NOT NULL DEFAULT 1 CHECK (jumlah >= 1),
  dicatat_oleh VARCHAR(50) NOT NULL,
  tgl_pinjam DATE NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Jakarta')::date),
  tenggat DATE NOT NULL,
  tgl_kembali TIMESTAMPTZ,
  catatan TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  CHECK (tenggat >= tgl_pinjam)
);
CREATE INDEX idx_pinjam_aktif ON peminjaman(barang_id) WHERE tgl_kembali IS NULL;
CREATE INDEX idx_pinjam_tenggat ON peminjaman(tenggat) WHERE tgl_kembali IS NULL;

CREATE TABLE opname (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(120) NOT NULL,
  lokasi_id INT REFERENCES lokasi(id) ON DELETE SET NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'berjalan' CHECK (status IN ('berjalan','selesai')),
  dibuat_oleh VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  selesai_at TIMESTAMPTZ
);
CREATE TABLE opname_item (
  id SERIAL PRIMARY KEY,
  opname_id INT NOT NULL REFERENCES opname(id) ON DELETE CASCADE,
  barang_id INT NOT NULL REFERENCES barang(id) ON DELETE CASCADE,
  status VARCHAR(15) NOT NULL DEFAULT 'belum' CHECK (status IN ('belum','ditemukan','salah_lokasi','hilang')),
  dipindai_oleh VARCHAR(50),
  dipindai_at TIMESTAMPTZ,
  UNIQUE (opname_id, barang_id)
);
CREATE INDEX idx_opname_item ON opname_item(opname_id, status);
