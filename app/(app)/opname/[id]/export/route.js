import { sql } from '@/lib/db';
import { getSession } from '@/lib/session';
import { OPNAME_LABEL } from '@/lib/barang';
const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
export async function GET(_req, { params }) {
  if (!(await getSession())) return new Response('Belum login', { status: 401 });
  const { id } = await params;
  if (!/^\d+$/.test(id)) return new Response('Tidak ditemukan', { status: 404 });
  const [o] = await sql`SELECT nama FROM opname WHERE id = ${id}`;
  if (!o) return new Response('Tidak ditemukan', { status: 404 });
  const rows = await sql`SELECT i.status, i.dipindai_oleh, i.dipindai_at, b.kode_barang, b.nama_barang, l.nama AS lokasi FROM opname_item i JOIN barang b ON b.id = i.barang_id LEFT JOIN lokasi l ON l.id = b.lokasi_id WHERE i.opname_id = ${id} ORDER BY i.status, b.kode_barang`;
  const lines = [['Kode', 'Nama Barang', 'Lokasi Tercatat', 'Hasil', 'Dipindai Oleh', 'Waktu Pindai'], ...rows.map((r) => [r.kode_barang, r.nama_barang, r.lokasi || '', OPNAME_LABEL[r.status], r.dipindai_oleh || '', r.dipindai_at ? new Date(r.dipindai_at).toISOString().slice(0, 19).replace('T', ' ') : ''])].map((r) => r.map(cell).join(','));
  return new Response('\uFEFF' + lines.join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="Opname_${id}_${new Date().toISOString().slice(0, 10)}.csv"` } });
}
