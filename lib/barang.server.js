import 'server-only';
import { sql } from '@/lib/db';
export async function logAktivitas(barangId, username, action, keterangan = '') {
  await sql`INSERT INTO log_barang (barang_id, username, action, keterangan) VALUES (${barangId}, ${username}, ${action}, ${keterangan})`;
}
export async function nextKode() {
  const [r] = await sql`SELECT COALESCE(MAX(SUBSTRING(kode_barang FROM 5)::int), 0) + 1 AS n FROM barang WHERE kode_barang ~ '^PDM-[0-9]+$'`;
  return 'PDM-' + String(r.n).padStart(4, '0');
}
export async function getBarang(id) {
  if (!/^\d+$/.test(String(id))) return null;
  const [b] = await sql`SELECT b.*, l.nama AS lokasi, to_char(b.tanggal_pembelian, 'YYYY-MM-DD') AS tgl FROM barang b LEFT JOIN lokasi l ON l.id = b.lokasi_id WHERE b.id = ${id}`;
  return b || null;
}
export async function getLokasi() { return sql`SELECT id, nama FROM lokasi ORDER BY nama`; }
export async function countPending() {
  const [r] = await sql`SELECT ((SELECT COUNT(*) FROM mutasi WHERE status='pending') + (SELECT COUNT(*) FROM request_barang WHERE status='pending'))::int AS n`;
  return r.n;
}
export async function countTerlambat(s, admin) {
  const own = admin ? '' : s.username;
  const [r] = await sql`SELECT COUNT(*)::int AS n FROM peminjaman WHERE tgl_kembali IS NULL AND tenggat < (now() AT TIME ZONE 'Asia/Jakarta')::date AND (${own} = '' OR dicatat_oleh = ${own})`;
  return r.n;
}
export async function getCfgSusut() {
  const rows = await sql`SELECT kategori, umur_tahun, residu_persen FROM kategori_susut`;
  return Object.fromEntries(rows.map((r) => [r.kategori, r]));
}
// Jadwal servis berikutnya (dari servis terakhir tiap barang) yang sudah lewat atau jatuh tempo hari ini
export async function countServisJatuhTempo() {
  const [r] = await sql`SELECT COUNT(*)::int AS n FROM (SELECT DISTINCT ON (s.barang_id) s.berikutnya FROM servis s JOIN barang b ON b.id = s.barang_id AND b.status = 'aktif' ORDER BY s.barang_id, s.tanggal DESC, s.id DESC) t
    WHERE t.berikutnya IS NOT NULL AND t.berikutnya <= (now() AT TIME ZONE 'Asia/Jakarta')::date`;
  return r.n;
}
