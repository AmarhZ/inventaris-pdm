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
  const [b] = await sql`SELECT *, to_char(tanggal_pembelian, 'YYYY-MM-DD') AS tgl FROM barang WHERE id = ${id}`;
  return b || null;
}
