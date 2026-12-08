'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { requireAdmin } from '@/lib/session';
const cek = (n) => (n.length < 2 || n.length > 60 ? 'Nama lokasi 2-60 karakter' : null);
export async function tambahLokasi(_prev, fd) {
  await requireAdmin();
  const nama = String(fd.get('nama') || '').trim();
  const error = cek(nama); if (error) return { error };
  const [d] = await sql`SELECT 1 AS x FROM lokasi WHERE lower(nama) = lower(${nama})`;
  if (d) return { error: 'Nama lokasi sudah ada' };
  await sql`INSERT INTO lokasi (nama) VALUES (${nama})`;
  revalidatePath('/lokasi');
  return { ok: `Lokasi "${nama}" ditambahkan` };
}
export async function ubahLokasi(id, _prev, fd) {
  await requireAdmin();
  const nama = String(fd.get('nama') || '').trim();
  const error = cek(nama); if (error) return { error, values: { nama } };
  const [d] = await sql`SELECT 1 AS x FROM lokasi WHERE lower(nama) = lower(${nama}) AND id <> ${id}`;
  if (d) return { error: 'Nama lokasi sudah ada', values: { nama } };
  await sql`UPDATE lokasi SET nama = ${nama} WHERE id = ${id}`;
  revalidatePath('/lokasi');
  redirect('/lokasi');
}
export async function hapusLokasi(id) {
  await requireAdmin();
  const [u] = await sql`SELECT (SELECT COUNT(*) FROM barang WHERE lokasi_id = ${id}) + (SELECT COUNT(*) FROM mutasi WHERE ke_lokasi_id = ${id} AND status = 'pending') AS n`;
  if (Number(u.n) > 0) return;
  await sql`DELETE FROM lokasi WHERE id = ${id}`;
  revalidatePath('/lokasi');
}
