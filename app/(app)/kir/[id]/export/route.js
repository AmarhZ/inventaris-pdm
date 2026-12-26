import { getSession } from '@/lib/session';
import { getKir } from '@/lib/kir';
import { cap } from '@/lib/barang';
const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
export async function GET(_req, { params }) {
  if (!(await getSession())) return new Response('Belum login', { status: 401 });
  const { id } = await params;
  const k = await getKir(id);
  if (!k) return new Response('Tidak ditemukan', { status: 404 });
  const lines = [['No', 'Kode', 'Nama Barang', 'Kategori', 'Tgl Perolehan', 'Jumlah', 'Satuan', 'Kondisi', 'Harga Satuan', 'Nilai', 'Keterangan'],
    ...k.rows.map((r, i) => [i + 1, r.kode_barang, r.nama_barang, r.kategori, r.tgl, r.jumlah, r.unit, cap(r.kondisi), r.harga, r.harga * r.jumlah, r.dipinjam > 0 ? `Dipinjam ${r.dipinjam}` : ''])].map((r) => r.map(cell).join(','));
  const nama = k.lok.nama.replace(/[^A-Za-z0-9]+/g, '_');
  return new Response('\uFEFF' + lines.join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="KIR_${nama}_${new Date().toISOString().slice(0, 10)}.csv"` } });
}
