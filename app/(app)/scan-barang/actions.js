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
const USER_STATUS = ['dipinjam', 'aktif', 'rusak'];

export async function updateStatus(barangId, _prev, fd) {
  const s = await needSession();
  const status = String(fd.get('status') || '');
  const ket = String(fd.get('keterangan') || '').trim();
  const allowed = isAdmin(s) ? KONDISI : USER_STATUS;
  if (!allowed.includes(status)) return { error: 'Status tidak diizinkan untuk akun Anda' };
  const r = await sql`UPDATE barang SET kondisi=${status}, updated_at=now() WHERE id=${barangId} AND status='aktif' RETURNING id`;
  if (!r.length) return { error: 'Barang tidak ditemukan atau nonaktif' };
  await logAktivitas(barangId, s.username, 'UPDATE_STATUS', `Status diubah menjadi: ${status}. ${ket}`.trim());
  revalidatePath('/scan-barang'); revalidatePath('/data-barang');
  return { ok: 'Status berhasil diperbarui' };
}

export async function ajukanMutasi(barangId, _prev, fd) {
  const s = await needSession();
  const dari = String(fd.get('dari_lokasi') || '').trim(), ke = String(fd.get('ke_lokasi') || '').trim(), alasan = String(fd.get('alasan') || '').trim();
  if (!dari || !ke || !alasan) return { error: 'Semua field wajib diisi' };
  await sql`INSERT INTO mutasi (barang_id, username, dari_lokasi, ke_lokasi, alasan) VALUES (${barangId}, ${s.username}, ${dari}, ${ke}, ${alasan})`;
  await logAktivitas(barangId, s.username, 'MUTASI_REQUEST', `Pengajuan mutasi: ${dari} → ${ke}`);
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
