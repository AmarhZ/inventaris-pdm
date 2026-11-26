import { neon } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';
const sql = neon(process.env.DATABASE_URL);
const hash = await bcrypt.hash('admin123', 10);
for (const [u, e, r] of [['superadmin','superadmin@pdm.com','super_admin'],['admin','admin@pdm.com','admin'],['user','user@pdm.com','user']])
  await sql`INSERT INTO users (username,email,password,role) VALUES (${u},${e},${hash},${r}) ON CONFLICT (username) DO NOTHING`;
const items = [
 ['PDM-001','Laptop Dell XPS 13','Elektronik','2024-01-15','Unit',5,'PT. Elektronik Maju',15000000,'baik','Laptop untuk staf administrasi'],
 ['PDM-002','Meja Kantor','Mebler','2024-02-20','Unit',10,'CV. Mebel Jaya',1200000,'baik','Meja kerja kayu jati'],
 ['PDM-003','Mobil Toyota Avanza','Kendaraan','2023-12-10','Unit',2,'Auto 2000',210000000,'baik','Kendaraan operasional'],
 ['PDM-004','Printer Epson L3150','Elektronik','2024-03-05','Unit',3,'PT. Sinar Komputer',2800000,'rusak ringan','Tinta sering macet'],
 ['PDM-005','Gelas Keramik','Pecah belah','2024-01-30','Lusin',5,'CV. Keramik Indah',250000,'baik','Untuk ruang meeting']];
for (const i of items) await sql`INSERT INTO barang (kode_barang,nama_barang,kategori,tanggal_pembelian,unit,jumlah,vendor,harga,kondisi,detail) VALUES (${i[0]},${i[1]},${i[2]},${i[3]},${i[4]},${i[5]},${i[6]},${i[7]},${i[8]},${i[9]}) ON CONFLICT (kode_barang) DO NOTHING`;
await sql`INSERT INTO log_barang (barang_id,user_id,action,keterangan) SELECT b.id,(SELECT id FROM users WHERE username='superadmin'),'CREATE','Barang baru ditambahkan' FROM barang b WHERE NOT EXISTS (SELECT 1 FROM log_barang)`;
console.log('Seed selesai. Login: superadmin / admin / user, password: admin123');
