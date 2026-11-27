import { sql } from '@/lib/db';
export const KATEGORI = ['Elektronik', 'Mebler', 'Kendaraan', 'Pecah belah', 'Kebersihan'];
export const KONDISI = ['baik', 'rusak ringan', 'rusak berat', 'perlu perbaikan', 'dipinjam', 'aktif', 'rusak'];
const BADGE = { baik: 's', aktif: 's', 'rusak ringan': 'w', 'perlu perbaikan': 'w', dipinjam: 'w', 'rusak berat': 'd', rusak: 'd' };
export const badge = (k) => BADGE[k] || 's';
export const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
export const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);
export const tgl = (s) => (s ? new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '-');
export const waktu = (d) => new Date(d).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' });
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
export const STATUS_BADGE = { pending: 'w', disetujui: 's', ditolak: 'd' };
export function parseKode(raw = '') {
  const t = String(raw).trim();
  try { const o = JSON.parse(t); if (o && o.kode) return String(o.kode).trim(); } catch {}
  return t;
}
