'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { requireAdmin } from '@/lib/session';
import { KATEGORI, KONDISI } from '@/lib/barang';
import { logAktivitas, nextKode } from '@/lib/barang.server';
import { hapusBerkas } from '@/lib/storage';

async function lokasiAda(id) { const r = await sql`SELECT 1 AS x FROM lokasi WHERE id = ${id}`; return r.length > 0; }
function parse(fd) {
  const v = {
    nama_barang: String(fd.get('nama_barang') || '').trim(), kategori: String(fd.get('kategori') || ''),
    tanggal_pembelian: String(fd.get('tanggal_pembelian') || ''), unit: String(fd.get('unit') || '').trim(),
    jumlah: parseInt(fd.get('jumlah'), 10), vendor: String(fd.get('vendor') || '').trim(),
    harga: Number(String(fd.get('harga') || '0').replace(/[^\d]/g, '')), kondisi: String(fd.get('kondisi') || ''),
    detail: String(fd.get('detail') || '').trim(), lokasi_id: parseInt(fd.get('lokasi_id'), 10),
  };
  let error = null;
  if (!v.nama_barang || !v.unit || !v.tanggal_pembelian) error = 'Nama, tanggal pembelian, dan unit wajib diisi';
  else if (!KATEGORI.includes(v.kategori)) error = 'Kategori tidak valid';
  else if (!KONDISI.includes(v.kondisi)) error = 'Kondisi tidak valid';
  else if (!(v.jumlah >= 1)) error = 'Jumlah minimal 1';
  else if (!(v.lokasi_id > 0)) error = 'Pilih lokasi barang';
  return { v, error };
}

export async function createBarang(_prev, fd) {
  const s = await requireAdmin();
  const { v, error } = parse(fd);
  if (error) return { error, values: v };
  if (!(await lokasiAda(v.lokasi_id))) return { error: 'Lokasi tidak valid', values: v };
  const kode = await nextKode();
  const [row] = await sql`INSERT INTO barang (kode_barang, nama_barang, kategori, tanggal_pembelian, unit, jumlah, vendor, harga, kondisi, detail, lokasi_id)
    VALUES (${kode}, ${v.nama_barang}, ${v.kategori}, ${v.tanggal_pembelian}, ${v.unit}, ${v.jumlah}, ${v.vendor}, ${v.harga}, ${v.kondisi}, ${v.detail}, ${v.lokasi_id}) RETURNING id`;
  await logAktivitas(row.id, s.username, 'CREATE', 'Barang baru ditambahkan: ' + v.nama_barang);
  revalidatePath('/data-barang');
  redirect('/data-barang/' + row.id);
}

export async function updateBarang(id, _prev, fd) {
  const s = await requireAdmin();
  const { v, error } = parse(fd);
  if (error) return { error, values: v };
  if (!(await lokasiAda(v.lokasi_id))) return { error: 'Lokasi tidak valid', values: v };
  await sql`UPDATE barang SET nama_barang=${v.nama_barang}, kategori=${v.kategori}, tanggal_pembelian=${v.tanggal_pembelian}, unit=${v.unit},
    jumlah=${v.jumlah}, vendor=${v.vendor}, harga=${v.harga}, kondisi=${v.kondisi}, detail=${v.detail}, lokasi_id=${v.lokasi_id}, updated_at=now() WHERE id=${id}`;
  await logAktivitas(id, s.username, 'UPDATE', 'Data barang diperbarui: ' + v.nama_barang);
  revalidatePath('/data-barang');
  redirect('/data-barang/' + id);
}

export async function setAktif(id, aktif) {
  const s = await requireAdmin();
  if (aktif) await sql`UPDATE barang SET status='aktif', deleted_at=NULL, updated_at=now() WHERE id=${id}`;
  else await sql`UPDATE barang SET status='tidak_aktif', deleted_at=now(), updated_at=now() WHERE id=${id}`;
  await logAktivitas(id, s.username, aktif ? 'RESTORE' : 'SOFT_DELETE', aktif ? 'Barang diaktifkan kembali' : 'Barang dinonaktifkan');
  revalidatePath('/data-barang');
  revalidatePath('/data-barang/' + id);
}

export async function hapusPermanen(id) {
  const s = await requireAdmin();
  if (s.role !== 'super_admin') throw new Error('Hanya Super Admin yang bisa menghapus permanen');
  const fotos = await sql`SELECT url FROM barang_foto WHERE barang_id=${id}`;
  await sql`DELETE FROM barang WHERE id=${id}`;
  for (const f of fotos) await hapusBerkas(f.url);
  revalidatePath('/data-barang');
  redirect('/data-barang?show=inactive');
}
