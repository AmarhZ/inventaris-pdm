-- Jalankan SEKALI di Neon SQL Editor (setelah migration-006). Menambah penyusutan, riwayat servis, dan foto barang.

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
