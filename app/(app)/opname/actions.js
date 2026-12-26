'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { getSession, requireAdmin } from '@/lib/session';
import { parseKode } from '@/lib/barang';
import { logAktivitas } from '@/lib/barang.server';

export async function mulaiOpname(_prev, fd) {
  const s = await requireAdmin();
  const nama = String(fd.get('nama') || '').trim(), raw = String(fd.get('lokasi_id') || '');
  const lokasi = raw ? parseInt(raw, 10) : null;
  if (nama.length < 2 || nama.length > 120) return { error: 'Nama sesi opname 2-120 karakter' };
  if (raw && !(lokasi > 0)) return { error: 'Lokasi tidak valid' };
  if (lokasi) { const [l] = await sql`SELECT 1 AS x FROM lokasi WHERE id = ${lokasi}`; if (!l) return { error: 'Lokasi tidak ditemukan' }; }
  const [dup] = await sql`SELECT 1 AS x FROM opname WHERE status = 'berjalan' AND lokasi_id IS NOT DISTINCT FROM ${lokasi}`;
  if (dup) return { error: 'Sudah ada sesi opname yang berjalan untuk lokasi ini. Selesaikan dulu.' };
  const [n] = await sql`SELECT COUNT(*)::int AS n FROM barang WHERE status = 'aktif' AND (${lokasi}::int IS NULL OR lokasi_id = ${lokasi})`;
  if (!n.n) return { error: 'Tidak ada barang aktif di lokasi ini' };
  const [o] = await sql`INSERT INTO opname (nama, lokasi_id, dibuat_oleh) VALUES (${nama}, ${lokasi}, ${s.username}) RETURNING id`;
  await sql`INSERT INTO opname_item (opname_id, barang_id) SELECT ${o.id}, id FROM barang WHERE status = 'aktif' AND (${lokasi}::int IS NULL OR lokasi_id = ${lokasi})`;
  revalidatePath('/opname'); revalidatePath('/dashboard');
  redirect('/opname/' + o.id);
}

// Dipanggil dari kamera (klien) maupun form manual. Mengembalikan { tipe: 'ok' | 'warn' | 'error', msg }
export async function catatScan(opnameId, raw) {
  const s = await getSession();
  if (!s) return { tipe: 'error', msg: 'Sesi berakhir, silakan login ulang' };
  const [o] = await sql`SELECT id FROM opname WHERE id = ${opnameId} AND status = 'berjalan'`;
  if (!o) return { tipe: 'error', msg: 'Sesi opname sudah selesai atau tidak ditemukan' };
  const kode = parseKode(raw);
  if (!kode) return { tipe: 'error', msg: 'Kode kosong' };
  const [b] = await sql`SELECT id, kode_barang, nama_barang FROM barang WHERE kode_barang = ${kode} AND status = 'aktif'`;
  if (!b) return { tipe: 'error', msg: `Kode "${kode.slice(0, 40)}" tidak dikenal` };
  const up = await sql`UPDATE opname_item SET status = 'ditemukan', dipindai_oleh = ${s.username}, dipindai_at = now() WHERE opname_id = ${opnameId} AND barang_id = ${b.id} AND status = 'belum' RETURNING id`;
  revalidatePath('/opname/' + opnameId);
  if (up.length) return { tipe: 'ok', msg: `${b.kode_barang} ${b.nama_barang}: ditemukan` };
  const [ada] = await sql`SELECT status FROM opname_item WHERE opname_id = ${opnameId} AND barang_id = ${b.id}`;
  if (ada) return { tipe: 'warn', msg: `${b.kode_barang} ${b.nama_barang}: ${ada.status === 'salah_lokasi' ? 'sudah dicatat sebagai salah lokasi' : 'sudah dipindai sebelumnya'}` };
  await sql`INSERT INTO opname_item (opname_id, barang_id, status, dipindai_oleh, dipindai_at) VALUES (${opnameId}, ${b.id}, 'salah_lokasi', ${s.username}, now()) ON CONFLICT DO NOTHING`;
  return { tipe: 'warn', msg: `${b.kode_barang} ${b.nama_barang}: bukan barang lokasi ini (dicatat salah lokasi)` };
}
export async function catatManual(opnameId, _prev, fd) { return catatScan(opnameId, String(fd.get('kode') || '')); }

export async function selesaiOpname(id) {
  const s = await requireAdmin();
  const [r] = await sql`WITH o AS (UPDATE opname SET status = 'selesai', selesai_at = now() WHERE id = ${id} AND status = 'berjalan' RETURNING id, nama),
    i AS (UPDATE opname_item SET status = 'hilang' WHERE opname_id = (SELECT id FROM o) AND status = 'belum' RETURNING 1)
    SELECT o.nama, (SELECT COUNT(*) FROM i)::int AS hilang FROM o`;
  if (r) {
    const [c] = await sql`SELECT COUNT(*) FILTER (WHERE status = 'ditemukan')::int AS ok, COUNT(*) FILTER (WHERE status = 'salah_lokasi')::int AS salah FROM opname_item WHERE opname_id = ${id}`;
    await logAktivitas(null, s.username, 'OPNAME_SELESAI', `Opname "${r.nama}": ${c.ok} ditemukan, ${r.hilang} hilang, ${c.salah} salah lokasi`);
  }
  revalidatePath('/opname'); revalidatePath('/opname/' + id); revalidatePath('/dashboard');
}
export async function hapusOpname(id) {
  await requireAdmin();
  await sql`DELETE FROM opname WHERE id = ${id}`;
  revalidatePath('/opname'); revalidatePath('/dashboard');
  redirect('/opname');
}
