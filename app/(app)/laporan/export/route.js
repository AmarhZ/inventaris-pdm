import { getSession, isAdmin } from '@/lib/session';
import { TYPES, getLaporan, parseParams } from '@/lib/laporan';
const cell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = "'" + s; // cegah formula injection di Excel
  return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
export async function GET(req) {
  if (!isAdmin(await getSession())) return new Response('Akses ditolak', { status: 403 });
  const p = parseParams(Object.fromEntries(req.nextUrl.searchParams));
  const data = await getLaporan(p.type, p);
  const T = TYPES[p.type];
  const lines = [T.head, ...data.map((r) => T.row(r, false))].map((r) => r.map(cell).join(','));
  const name = `Laporan_${p.type}_${p.tahun}_${new Date().toISOString().slice(0, 10)}.csv`;
  return new Response('\uFEFF' + lines.join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}"` } });
}
