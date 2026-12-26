'use server';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { getSession, isAdmin } from '@/lib/session';
import { KATEGORI, KONDISI } from '@/lib/barang';
import { logAktivitas } from '@/lib/barang.server';

async function needSession() {
  const s = await getSession();
  if (!s) throw new Error('Belum login');
  return s;
}
const USER_STATUS = ['aktif', 'rusak']; // 'dipinjam' kini dicatat lewat modul Peminjaman

export async function updateStatus(barangId, _prev, fd) {
  const s = await needSession();
  const status = String(fd.get('status') || '');
  const ket = String(fd.get('keterangan') || '').trim();
  const allowed = isAdmin(s) ? KONDISI.filter((k) => k !== 'dipinjam') : USER_STATUS;
  if (!allowed.includes(status)) return { error: 'Status tidak diizinkan untuk akun Anda' };
  const r = await sql`UPDATE barang SET kondisi=${status}, updated_at=now() WHERE id=${barangId} AND status='aktif' RETURNING id`;
  if (!r.length) return { error: 'Barang tidak ditemukan atau nonaktif' };
  await logAktivitas(barangId, s.username, 'UPDATE_STATUS', `Status diubah menjadi: ${status}. ${ket}`.trim());
  revalidatePath('/scan-barang'); revalidatePath('/data-barang');
  return { ok: 'Status berhasil diperbarui' };
}

export async function ajukanMutasi(barangId, _prev, fd) {
  const s = await needSession();
  const ke = parseInt(fd.get('ke_lokasi_id'), 10), alasan = String(fd.get('alasan') || '').trim();
  if (!(ke > 0) || !alasan) return { error: 'Pilih lokasi tujuan dan isi alasan' };
  const [b] = await sql`SELECT b.id, b.lokasi_id, l.nama FROM barang b LEFT JOIN lokasi l ON l.id = b.lokasi_id WHERE b.id = ${barangId} AND b.status = 'aktif'`;
  if (!b) return { error: 'Barang tidak ditemukan atau nonaktif' };
  const [k] = await sql`SELECT id, nama FROM lokasi WHERE id = ${ke}`;
  if (!k) return { error: 'Lokasi tujuan tidak valid' };
  if (k.id === b.lokasi_id) return { error: 'Lokasi tujuan sama dengan lokasi saat ini' };
  const [pend] = await sql`SELECT 1 AS x FROM mutasi WHERE barang_id = ${barangId} AND status = 'pending'`;
  if (pend) return { error: 'Barang ini sudah punya pengajuan mutasi yang menunggu persetujuan' };
  const dari = b.nama || '(belum diatur)';
  await sql`INSERT INTO mutasi (barang_id, username, dari_lokasi, ke_lokasi, dari_lokasi_id, ke_lokasi_id, alasan) VALUES (${barangId}, ${s.username}, ${dari}, ${k.nama}, ${b.lokasi_id}, ${k.id}, ${alasan})`;
  await logAktivitas(barangId, s.username, 'MUTASI_REQUEST', `Pengajuan mutasi: ${dari} → ${k.nama}`);
  revalidatePath('/scan-barang'); revalidatePath('/persetujuan');
  return { ok: 'Pengajuan mutasi terkirim, menunggu persetujuan admin' };
}

export async function requestBarang(_prev, fd) {
  const s = await needSession();
  const nama = String(fd.get('nama_barang') || '').trim(), kategori = String(fd.get('kategori') || ''), alasan = String(fd.get('alasan') || '').trim();
  const jumlah = parseInt(fd.get('jumlah'), 10);
  if (!nama || !alasan || !KATEGORI.includes(kategori) || !(jumlah >= 1)) return { error: 'Lengkapi semua field dengan benar' };
  await sql`INSERT INTO request_barang (username, nama_barang, kategori, jumlah, alasan) VALUES (${s.username}, ${nama}, ${kategori}, ${jumlah}, ${alasan})`;
  await logAktivitas(null, s.username, 'REQUEST_BARANG', `Request barang: ${nama} (${kategori})`);
  revalidatePath('/scan-barang'); revalidatePath('/persetujuan');
  return { ok: 'Permintaan terkirim ke admin' };
}
