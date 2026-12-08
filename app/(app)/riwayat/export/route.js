import { getSession, isAdmin } from '@/lib/session';
import { parseRiwayat, queryRiwayat } from '@/lib/riwayat';
const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
export async function GET(req) {
  const s = await getSession();
  if (!s) return new Response('Belum login', { status: 401 });
  const p = parseRiwayat(Object.fromEntries(req.nextUrl.searchParams));
  const { rows } = await queryRiwayat(p, isAdmin(s) ? '' : s.username, 100000, 0);
  const lines = [['Waktu', 'User', 'Aksi', 'Kode Barang', 'Nama Barang', 'Keterangan'], ...rows.map((r) => [new Date(r.created_at).toISOString().slice(0, 19).replace('T', ' '), r.username, r.action, r.kode_barang || '', r.nama_barang || '', r.keterangan || ''])].map((r) => r.map(cell).join(','));
  return new Response('\uFEFF' + lines.join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="Riwayat_${new Date().toISOString().slice(0, 10)}.csv"` } });
}
