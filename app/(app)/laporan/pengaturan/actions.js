'use server';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { requireAdmin } from '@/lib/session';
import { KATEGORI } from '@/lib/barang';
export async function simpanSusut(_prev, fd) {
  await requireAdmin();
  const nilai = [];
  for (let i = 0; i < KATEGORI.length; i++) {
    const umur = parseInt(fd.get('umur_' + i), 10), residu = parseInt(fd.get('residu_' + i), 10);
    if (!(umur >= 1 && umur <= 50)) return { error: `Umur ekonomis ${KATEGORI[i]} harus 1-50 tahun` };
    if (!(residu >= 0 && residu <= 90)) return { error: `Nilai sisa ${KATEGORI[i]} harus 0-90%` };
    nilai.push([KATEGORI[i], umur, residu]);
  }
  for (const [k, u, r] of nilai) await sql`UPDATE kategori_susut SET umur_tahun = ${u}, residu_persen = ${r} WHERE kategori = ${k}`;
  revalidatePath('/laporan'); revalidatePath('/dashboard'); revalidatePath('/data-barang');
  return { ok: 'Pengaturan penyusutan disimpan' };
}
