-- Jalankan SEKALI di Neon SQL Editor (setelah migration-005). Menambah penanggung jawab ruangan untuk KIR.
ALTER TABLE lokasi ADD COLUMN penanggung_jawab VARCHAR(100);
