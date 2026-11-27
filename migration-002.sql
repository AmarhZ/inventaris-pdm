-- Jalankan SEKALI di Neon SQL Editor jika schema.sql lama sudah pernah dijalankan.
-- Mengganti user_id (FK ke users) menjadi username (teks), karena akun kini ada di .env.
ALTER TABLE log_barang ADD COLUMN username VARCHAR(50);
UPDATE log_barang l SET username = COALESCE((SELECT u.username FROM users u WHERE u.id = l.user_id), 'sistem');
ALTER TABLE log_barang ALTER COLUMN username SET NOT NULL;
ALTER TABLE log_barang DROP COLUMN user_id;
ALTER TABLE mutasi ADD COLUMN username VARCHAR(50);
UPDATE mutasi m SET username = COALESCE((SELECT u.username FROM users u WHERE u.id = m.user_id), 'sistem');
ALTER TABLE mutasi ALTER COLUMN username SET NOT NULL;
ALTER TABLE mutasi DROP COLUMN user_id;
ALTER TABLE request_barang ADD COLUMN username VARCHAR(50);
UPDATE request_barang r SET username = COALESCE((SELECT u.username FROM users u WHERE u.id = r.user_id), 'sistem');
ALTER TABLE request_barang ALTER COLUMN username SET NOT NULL;
ALTER TABLE request_barang DROP COLUMN user_id;
DROP TABLE users;
