'use server';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { requireAdmin } from '@/lib/session';
import { deteksiGambar, hapusBerkas, simpanFoto, storageMode } from '@/lib/storage';
import { logAktivitas } from '@/lib/barang.server';
const MAKS = 5, UKURAN = 4 * 1024 * 1024;
export async function unggahFoto(barangId, _prev, fd) {
  const s = await requireAdmin();
  if (storageMode() === 'none') return { error: 'Penyimpanan foto belum dikonfigurasi (isi BLOB_READ_WRITE_TOKEN di Vercel).' };
  const f = fd.get('foto');
  if (!f || typeof f === 'string' || !f.size) return { error: 'Pilih berkas foto terlebih dahulu' };
  if (f.size > UKURAN) return { error: 'Ukuran foto maksimal 4 MB' };
  const buf = Buffer.from(await f.arrayBuffer()), tipe = deteksiGambar(buf);
  if (!tipe) return { error: 'Format tidak didukung. Gunakan JPG, PNG, atau WebP.' };
  const [b] = await sql`SELECT id FROM barang WHERE id = ${barangId} AND status <> 'dihapus'`;
  if (!b) return { error: 'Barang tidak ditemukan' };
  const [c] = await sql`SELECT COUNT(*)::int AS n FROM barang_foto WHERE barang_id = ${barangId}`;
  if (c.n >= MAKS) return { error: `Maksimal ${MAKS} foto per barang. Hapus salah satu dulu.` };
  const url = await simpanFoto(buf, tipe.ext, tipe.type);
  await sql`INSERT INTO barang_foto (barang_id, url, nama_file, ukuran, diunggah_oleh) VALUES (${barangId}, ${url}, ${String(f.name || '').slice(0, 120)}, ${buf.length}, ${s.username})`;
  await logAktivitas(barangId, s.username, 'FOTO_TAMBAH', 'Foto barang ditambahkan');
  revalidatePath('/data-barang'); revalidatePath('/data-barang/' + barangId); revalidatePath('/scan-barang');
  return { ok: 'Foto berhasil diunggah' };
}
export async function hapusFoto(id) {
  const s = await requireAdmin();
  const [r] = await sql`DELETE FROM barang_foto WHERE id = ${id} RETURNING barang_id, url`;
  if (!r) return;
  await hapusBerkas(r.url);
  await logAktivitas(r.barang_id, s.username, 'FOTO_HAPUS', 'Foto barang dihapus');
  revalidatePath('/data-barang'); revalidatePath('/data-barang/' + r.barang_id); revalidatePath('/scan-barang');
}
