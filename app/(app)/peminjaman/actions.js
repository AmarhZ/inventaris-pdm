'use server';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { getSession, isAdmin } from '@/lib/session';
import { RUSAK, hariIni } from '@/lib/barang';
import { logAktivitas } from '@/lib/barang.server';

async function needSession() { const s = await getSession(); if (!s) throw new Error('Belum login'); return s; }
const refresh = (id) => { revalidatePath('/peminjaman'); revalidatePath('/scan-barang'); revalidatePath('/dashboard'); if (id) revalidatePath('/data-barang/' + id); };
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function pinjamBarang(barangId, _prev, fd) {
  const s = await needSession();
  const peminjam = String(fd.get('peminjam') || '').trim(), catatan = String(fd.get('catatan') || '').trim();
  const jumlah = parseInt(fd.get('jumlah'), 10), tenggat = String(fd.get('tenggat') || '');
  if (peminjam.length < 2 || peminjam.length > 100) return { error: 'Nama peminjam 2-100 karakter' };
  if (!(jumlah >= 1)) return { error: 'Jumlah minimal 1' };
  if (!DATE.test(tenggat) || isNaN(Date.parse(tenggat))) return { error: 'Tanggal tenggat tidak valid' };
  if (tenggat < hariIni()) return { error: 'Tenggat tidak boleh sebelum hari ini' };
  if (tenggat > hariIni(366)) return { error: 'Tenggat maksimal 1 tahun dari hari ini' };
  const [b] = await sql`SELECT id, jumlah, kondisi, nama_barang FROM barang WHERE id = ${barangId} AND status = 'aktif'`;
  if (!b) return { error: 'Barang tidak ditemukan atau nonaktif' };
  if (RUSAK.includes(b.kondisi)) return { error: `Barang berkondisi "${b.kondisi}" tidak bisa dipinjamkan` };
  // Satu pernyataan: cek stok tersedia dan simpan sekaligus
  const r = await sql`INSERT INTO peminjaman (barang_id, peminjam, jumlah, dicatat_oleh, tenggat, catatan)
    SELECT ${barangId}, ${peminjam}, ${jumlah}, ${s.username}, ${tenggat}::date, ${catatan}
    WHERE (SELECT COALESCE(SUM(jumlah), 0) FROM peminjaman WHERE barang_id = ${barangId} AND tgl_kembali IS NULL) + ${jumlah} <= ${b.jumlah} RETURNING id`;
  if (!r.length) {
    const [u] = await sql`SELECT COALESCE(SUM(jumlah), 0)::int AS n FROM peminjaman WHERE barang_id = ${barangId} AND tgl_kembali IS NULL`;
    const sisa = b.jumlah - u.n;
    return { error: sisa <= 0 ? 'Semua unit barang ini sedang dipinjam' : `Stok tersedia hanya ${sisa} unit` };
  }
  await logAktivitas(barangId, s.username, 'PINJAM', `Dipinjam oleh ${peminjam} (${jumlah} unit), tenggat ${tenggat}`);
  refresh(barangId);
  return { ok: `Peminjaman oleh ${peminjam} tercatat, tenggat ${tenggat}` };
}

async function izin(id) {
  const s = await needSession();
  const [p] = await sql`SELECT id, barang_id, peminjam, jumlah, dicatat_oleh FROM peminjaman WHERE id = ${id} AND tgl_kembali IS NULL`;
  if (!p || !(isAdmin(s) || p.dicatat_oleh === s.username)) return [s, null];
  return [s, p];
}
export async function kembalikan(id) {
  const [s, p] = await izin(id);
  if (!p) return;
  const r = await sql`UPDATE peminjaman SET tgl_kembali = now() WHERE id = ${id} AND tgl_kembali IS NULL RETURNING id`;
  if (r.length) await logAktivitas(p.barang_id, s.username, 'KEMBALI', `Dikembalikan oleh ${p.peminjam} (${p.jumlah} unit)`);
  refresh(p.barang_id);
}
export async function perpanjang(id) {
  const [s, p] = await izin(id);
  if (!p) return;
  const [r] = await sql`UPDATE peminjaman SET tenggat = tenggat + 7 WHERE id = ${id} AND tgl_kembali IS NULL RETURNING to_char(tenggat, 'YYYY-MM-DD') AS t`;
  if (r) await logAktivitas(p.barang_id, s.username, 'PERPANJANG', `Tenggat ${p.peminjam} diperpanjang 7 hari menjadi ${r.t}`);
  refresh(p.barang_id);
}
