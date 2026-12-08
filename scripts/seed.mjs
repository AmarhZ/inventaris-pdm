import { neon } from '@neondatabase/serverless';
import { randomBytes, scryptSync } from 'crypto';
const sql = neon(process.env.DATABASE_URL);
const { SEED_USERNAME: su, SEED_PASSWORD: sp, SEED_EMAIL: se } = process.env;
if (su && sp && se) {
  const salt = randomBytes(16).toString('hex');
  const hash = `${salt}:${scryptSync(sp, salt, 64).toString('hex')}`;
  await sql`INSERT INTO users (username,email,password_hash,role) VALUES (${su},${se},${hash},'super_admin') ON CONFLICT (username) DO NOTHING`;
  console.log('Akun super admin dibuat:', su);
}
const items = [
 ['PDM-0001','Laptop Dell XPS 13','Elektronik','2024-01-15','Unit',5,'PT. Elektronik Maju',15000000,'baik','Laptop untuk staf administrasi'],
 ['PDM-0002','Meja Kantor','Mebler','2024-02-20','Unit',10,'CV. Mebel Jaya',1200000,'baik','Meja kerja kayu jati'],
 ['PDM-0003','Mobil Toyota Avanza','Kendaraan','2023-12-10','Unit',2,'Auto 2000',210000000,'baik','Kendaraan operasional'],
 ['PDM-0004','Printer Epson L3150','Elektronik','2024-03-05','Unit',3,'PT. Sinar Komputer',2800000,'rusak ringan','Tinta sering macet'],
 ['PDM-0005','Gelas Keramik','Pecah belah','2024-01-30','Lusin',5,'CV. Keramik Indah',250000,'baik','Untuk ruang meeting']];
for (const i of items) await sql`INSERT INTO barang (kode_barang,nama_barang,kategori,tanggal_pembelian,unit,jumlah,vendor,harga,kondisi,detail) VALUES (${i[0]},${i[1]},${i[2]},${i[3]},${i[4]},${i[5]},${i[6]},${i[7]},${i[8]},${i[9]}) ON CONFLICT (kode_barang) DO NOTHING`;
await sql`UPDATE barang SET lokasi_id = (SELECT id FROM lokasi WHERE nama = 'Kantor PDM') WHERE lokasi_id IS NULL`;
await sql`INSERT INTO log_barang (barang_id,username,action,keterangan) SELECT b.id,'sistem','CREATE','Barang baru ditambahkan' FROM barang b WHERE NOT EXISTS (SELECT 1 FROM log_barang)`;
console.log('Seed data barang selesai.');
