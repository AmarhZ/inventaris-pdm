import 'server-only';
import { sql } from '@/lib/db';
// id '0' = barang tanpa lokasi. Mengembalikan null jika lokasi tidak ada.
export async function getKir(idStr) {
  if (!/^\d+$/.test(idStr)) return null;
  const lid = Number(idStr) === 0 ? null : Number(idStr);
  let lok = { id: 0, nama: 'Belum diatur', penanggung_jawab: null };
  if (lid) { [lok] = await sql`SELECT id, nama, penanggung_jawab FROM lokasi WHERE id = ${lid}`; if (!lok) return null; }
  const rows = await sql`SELECT b.id, b.kode_barang, b.nama_barang, b.kategori, b.jumlah, b.unit, b.harga::float AS harga, b.kondisi, to_char(b.tanggal_pembelian, 'YYYY-MM-DD') AS tgl,
      (SELECT COALESCE(SUM(p.jumlah), 0)::int FROM peminjaman p WHERE p.barang_id = b.id AND p.tgl_kembali IS NULL) AS dipinjam
      FROM barang b WHERE b.status = 'aktif' AND b.lokasi_id IS NOT DISTINCT FROM ${lid} ORDER BY b.kategori, b.kode_barang`;
  return { lok, rows };
}
export const kelompok = (k) => (['baik', 'aktif', 'dipinjam'].includes(k) ? 'Baik' : ['rusak ringan', 'perlu perbaikan'].includes(k) ? 'Kurang baik' : 'Rusak berat');
