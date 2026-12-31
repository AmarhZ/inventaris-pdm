'use server';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { requireAdmin } from '@/lib/session';
import { JENIS_SERVIS, RUSAK, hariIni } from '@/lib/barang';
import { logAktivitas } from '@/lib/barang.server';
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const refresh = (id) => { revalidatePath('/servis'); revalidatePath('/dashboard'); revalidatePath('/data-barang/' + id); };
export async function catatServis(barangId, _prev, fd) {
  const s = await requireAdmin();
  const tanggal = String(fd.get('tanggal') || ''), jenis = String(fd.get('jenis') || ''), ket = String(fd.get('keterangan') || '').trim(), vendor = String(fd.get('vendor') || '').trim();
  const berikutnya = String(fd.get('berikutnya') || ''), biayaRaw = String(fd.get('biaya') || '0').replace(/[^\d]/g, ''), biaya = Number(biayaRaw || 0);
  if (!DATE.test(tanggal) || isNaN(Date.parse(tanggal))) return { error: 'Tanggal servis tidak valid' };
  if (tanggal > hariIni()) return { error: 'Tanggal servis tidak boleh di masa depan' };
  if (!JENIS_SERVIS[jenis]) return { error: 'Jenis servis tidak valid' };
  if (vendor.length > 100) return { error: 'Nama vendor maksimal 100 karakter' };
  if (/-/.test(String(fd.get('biaya') || ''))) return { error: 'Biaya tidak boleh negatif' };
  if (!(biaya >= 0 && biaya <= 1e12)) return { error: 'Biaya tidak valid' };
  if (berikutnya) {
    if (!DATE.test(berikutnya) || isNaN(Date.parse(berikutnya))) return { error: 'Tanggal servis berikutnya tidak valid' };
    if (berikutnya < tanggal) return { error: 'Servis berikutnya tidak boleh sebelum tanggal servis' };
    if (berikutnya > hariIni(3650)) return { error: 'Servis berikutnya maksimal 10 tahun lagi' };
  }
  const [b] = await sql`SELECT id, kondisi, nama_barang FROM barang WHERE id = ${barangId} AND status = 'aktif'`;
  if (!b) return { error: 'Barang tidak ditemukan atau nonaktif' };
  await sql`INSERT INTO servis (barang_id, tanggal, jenis, keterangan, biaya, vendor, berikutnya, dicatat_oleh) VALUES (${barangId}, ${tanggal}::date, ${jenis}, ${ket}, ${biaya}, ${vendor || null}, ${berikutnya || null}, ${s.username})`;
  let tambahan = '';
  if (fd.get('set_baik') && jenis === 'perbaikan' && (RUSAK.includes(b.kondisi) || b.kondisi === 'rusak ringan')) {
    await sql`UPDATE barang SET kondisi = 'baik', updated_at = now() WHERE id = ${barangId}`; tambahan = '; kondisi dikembalikan ke baik';
  }
  await logAktivitas(barangId, s.username, 'SERVIS', `${JENIS_SERVIS[jenis]} ${tanggal}, biaya Rp ${biaya.toLocaleString('id-ID')}${tambahan}`);
  refresh(barangId);
  return { ok: 'Servis berhasil dicatat' };
}
export async function hapusServis(id) {
  const s = await requireAdmin();
  const [r] = await sql`DELETE FROM servis WHERE id = ${id} RETURNING barang_id, jenis, tanggal::text AS t`;
  if (!r) return;
  await logAktivitas(r.barang_id, s.username, 'SERVIS_HAPUS', `Catatan servis ${JENIS_SERVIS[r.jenis]} ${r.t} dihapus`);
  refresh(r.barang_id);
}
