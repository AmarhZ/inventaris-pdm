-- Jalankan di Neon SQL Editor. Konversi dari database.sql (MySQL) ke PostgreSQL.
CREATE TABLE lokasi (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(60) NOT NULL,
  penanggung_jawab VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE UNIQUE INDEX uq_lokasi_nama ON lokasi (lower(nama));

CREATE TABLE barang (
  id SERIAL PRIMARY KEY,
  kode_barang VARCHAR(20) UNIQUE NOT NULL,
  nama_barang VARCHAR(100) NOT NULL,
  kategori VARCHAR(20) NOT NULL CHECK (kategori IN ('Elektronik','Mebler','Kendaraan','Pecah belah','Kebersihan')),
  tanggal_pembelian DATE NOT NULL,
  unit VARCHAR(50) NOT NULL,
  jumlah INT NOT NULL DEFAULT 1,
  vendor VARCHAR(100),
  harga NUMERIC(15,2) NOT NULL DEFAULT 0,
  kondisi VARCHAR(20) NOT NULL DEFAULT 'baik' CHECK (kondisi IN ('baik','rusak ringan','rusak berat','perlu perbaikan','dipinjam','aktif','rusak')),
  detail TEXT,
  lokasi_id INT REFERENCES lokasi(id) ON DELETE RESTRICT,
  status VARCHAR(15) NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif','tidak_aktif','dihapus')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ
);
CREATE TABLE log_barang (
  id SERIAL PRIMARY KEY,
  barang_id INT REFERENCES barang(id) ON DELETE CASCADE, -- boleh NULL untuk log request barang
  username VARCHAR(50) NOT NULL,
  action VARCHAR(50) NOT NULL,
  keterangan TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE mutasi (
  id SERIAL PRIMARY KEY,
  barang_id INT NOT NULL REFERENCES barang(id) ON DELETE CASCADE,
  username VARCHAR(50) NOT NULL,
  dari_lokasi VARCHAR(100) NOT NULL,
  ke_lokasi VARCHAR(100) NOT NULL,
  dari_lokasi_id INT REFERENCES lokasi(id) ON DELETE SET NULL,
  ke_lokasi_id INT REFERENCES lokasi(id) ON DELETE SET NULL,
  alasan TEXT,
  status VARCHAR(15) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','disetujui','ditolak')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE request_barang (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) NOT NULL,
  nama_barang VARCHAR(100) NOT NULL,
  kategori VARCHAR(20) NOT NULL CHECK (kategori IN ('Elektronik','Mebler','Kendaraan','Pecah belah','Kebersihan')),
  alasan TEXT NOT NULL,
  jumlah INT NOT NULL DEFAULT 1,
  status VARCHAR(15) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','disetujui','ditolak')),
  catatan_admin TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_barang_status ON barang(status);
CREATE INDEX idx_log_barang ON log_barang(barang_id, created_at DESC);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('super_admin','admin','user')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_barang_lokasi ON barang(lokasi_id);
INSERT INTO lokasi (nama) VALUES ('Kantor PDM'), ('Aula'), ('Gudang'), ('Ruang Rapat'), ('Garasi');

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

CREATE TABLE kategori_susut (
  kategori VARCHAR(20) PRIMARY KEY CHECK (kategori IN ('Elektronik','Mebler','Kendaraan','Pecah belah','Kebersihan')),
  umur_tahun INT NOT NULL CHECK (umur_tahun BETWEEN 1 AND 50),
  residu_persen INT NOT NULL DEFAULT 0 CHECK (residu_persen BETWEEN 0 AND 90)
);
INSERT INTO kategori_susut (kategori, umur_tahun, residu_persen) VALUES ('Elektronik', 4, 0), ('Mebler', 8, 0), ('Kendaraan', 8, 0), ('Pecah belah', 4, 0), ('Kebersihan', 2, 0);

CREATE TABLE servis (
  id SERIAL PRIMARY KEY,
  barang_id INT NOT NULL REFERENCES barang(id) ON DELETE CASCADE,
  tanggal DATE NOT NULL,
  jenis VARCHAR(12) NOT NULL CHECK (jenis IN ('perbaikan', 'perawatan', 'inspeksi')),
  keterangan TEXT,
  biaya NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (biaya >= 0),
  vendor VARCHAR(100),
  berikutnya DATE,
  dicatat_oleh VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  CHECK (berikutnya IS NULL OR berikutnya >= tanggal)
);
CREATE INDEX idx_servis_barang ON servis(barang_id, tanggal DESC);

CREATE TABLE barang_foto (
  id SERIAL PRIMARY KEY,
  barang_id INT NOT NULL REFERENCES barang(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  nama_file VARCHAR(120),
  ukuran INT,
  diunggah_oleh VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_foto_barang ON barang_foto(barang_id, id);
