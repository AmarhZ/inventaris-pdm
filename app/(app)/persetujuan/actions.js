'use server';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { requireAdmin } from '@/lib/session';
import { logAktivitas } from '@/lib/barang.server';
const OK = ['disetujui', 'ditolak'];
export async function setMutasi(id, status) {
  const s = await requireAdmin();
  if (!OK.includes(status)) return;
  let m;
  if (status === 'disetujui') {
    // Satu pernyataan SQL: status mutasi + pemindahan lokasi barang berhasil bersama-sama atau tidak sama sekali.
    [m] = await sql`WITH m AS (UPDATE mutasi SET status='disetujui', updated_at=now() WHERE id=${id} AND status='pending' AND ke_lokasi_id IS NOT NULL RETURNING barang_id, dari_lokasi, ke_lokasi, ke_lokasi_id),
      b AS (UPDATE barang SET lokasi_id=(SELECT ke_lokasi_id FROM m), updated_at=now() WHERE id=(SELECT barang_id FROM m) RETURNING id)
      SELECT m.barang_id, m.dari_lokasi, m.ke_lokasi FROM m`;
  } else {
    [m] = await sql`UPDATE mutasi SET status='ditolak', updated_at=now() WHERE id=${id} AND status='pending' RETURNING barang_id, dari_lokasi, ke_lokasi`;
  }
  if (m) await logAktivitas(m.barang_id, s.username, 'MUTASI_' + status.toUpperCase(), status === 'disetujui' ? `Pindah: ${m.dari_lokasi} → ${m.ke_lokasi}` : `Mutasi ditolak: ${m.dari_lokasi} → ${m.ke_lokasi}`);
  revalidatePath('/persetujuan'); revalidatePath('/scan-barang'); revalidatePath('/data-barang'); revalidatePath('/', 'layout');
}
export async function setRequest(id, status) {
  const s = await requireAdmin();
  if (!OK.includes(status)) return;
  const [r] = await sql`UPDATE request_barang SET status=${status}, updated_at=now() WHERE id=${id} AND status='pending' RETURNING nama_barang`;
  if (r) await logAktivitas(null, s.username, 'REQUEST_' + status.toUpperCase(), `Request barang ${r.nama_barang}: ${status}`);
  revalidatePath('/persetujuan'); revalidatePath('/scan-barang');
}
