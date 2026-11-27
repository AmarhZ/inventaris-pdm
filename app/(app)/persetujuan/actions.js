'use server';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { requireAdmin } from '@/lib/session';
import { logAktivitas } from '@/lib/barang.server';
const OK = ['disetujui', 'ditolak'];
export async function setMutasi(id, status) {
  const s = await requireAdmin();
  if (!OK.includes(status)) return;
  const [m] = await sql`UPDATE mutasi SET status=${status}, updated_at=now() WHERE id=${id} AND status='pending' RETURNING barang_id, dari_lokasi, ke_lokasi`;
  if (m) await logAktivitas(m.barang_id, s.username, 'MUTASI_' + status.toUpperCase(), `Mutasi ${status}: ${m.dari_lokasi} → ${m.ke_lokasi}`);
  revalidatePath('/persetujuan'); revalidatePath('/scan-barang');
}
export async function setRequest(id, status) {
  const s = await requireAdmin();
  if (!OK.includes(status)) return;
  const [r] = await sql`UPDATE request_barang SET status=${status}, updated_at=now() WHERE id=${id} AND status='pending' RETURNING nama_barang`;
  if (r) await logAktivitas(null, s.username, 'REQUEST_' + status.toUpperCase(), `Request barang ${r.nama_barang}: ${status}`);
  revalidatePath('/persetujuan'); revalidatePath('/scan-barang');
}
