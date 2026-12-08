-- Jalankan SEKALI di Neon SQL Editor jika database sudah dibuat dari schema.sql versi lama.
CREATE TABLE lokasi (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(60) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE UNIQUE INDEX uq_lokasi_nama ON lokasi (lower(nama));
ALTER TABLE barang ADD COLUMN lokasi_id INT REFERENCES lokasi(id) ON DELETE RESTRICT;
ALTER TABLE mutasi ADD COLUMN dari_lokasi_id INT REFERENCES lokasi(id) ON DELETE SET NULL;
ALTER TABLE mutasi ADD COLUMN ke_lokasi_id INT REFERENCES lokasi(id) ON DELETE SET NULL;
CREATE INDEX idx_barang_lokasi ON barang(lokasi_id);
INSERT INTO lokasi (nama) VALUES ('Kantor PDM'), ('Aula'), ('Gudang'), ('Ruang Rapat'), ('Garasi');
-- Barang lama belum punya lokasi (tampil "Belum diatur"). Atur lewat Edit Barang,
-- atau isi sekaligus, misalnya: UPDATE barang SET lokasi_id = (SELECT id FROM lokasi WHERE nama='Kantor PDM') WHERE lokasi_id IS NULL;
