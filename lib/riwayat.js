import 'server-only';
import { sql } from '@/lib/db';
export const AKSI = ['CREATE', 'UPDATE', 'UPDATE_STATUS', 'SOFT_DELETE', 'RESTORE', 'MUTASI_REQUEST', 'MUTASI_DISETUJUI', 'MUTASI_DITOLAK', 'REQUEST_BARANG', 'REQUEST_DISETUJUI', 'REQUEST_DITOLAK', 'PINJAM', 'KEMBALI', 'PERPANJANG', 'OPNAME_SELESAI', 'SERVIS', 'SERVIS_HAPUS', 'FOTO_TAMBAH', 'FOTO_HAPUS'];
export const AKSI_BADGE = (a) => (/DITOLAK|DELETE|HAPUS/.test(a) ? 'd' : /DISETUJUI|CREATE|RESTORE|KEMBALI/.test(a) ? 's' : 'w');
const D = /^\d{4}-\d{2}-\d{2}$/;
export function parseRiwayat(sp) {
  const bid = parseInt(sp.barang, 10);
  return { mulai: D.test(sp.mulai || '') ? sp.mulai : '', sampai: D.test(sp.sampai || '') ? sp.sampai : '', aksi: AKSI.includes(sp.aksi) ? sp.aksi : '', barang: bid > 0 ? bid : 0, page: Math.max(1, parseInt(sp.page, 10) || 1) };
}
export async function queryRiwayat(p, own, limit = 20, offset = 0) {
  const from = p.mulai || '1900-01-01', to = p.sampai || '2999-12-31';
  const rows = await sql`SELECT l.id, l.action, l.keterangan, l.username, l.created_at, b.kode_barang, b.nama_barang FROM log_barang l LEFT JOIN barang b ON b.id = l.barang_id
    WHERE l.created_at >= ${from}::date AND l.created_at < (${to}::date + 1) AND (${p.aksi} = '' OR l.action = ${p.aksi}) AND (${p.barang} = 0 OR l.barang_id = ${p.barang}) AND (${own} = '' OR l.username = ${own})
    ORDER BY l.created_at DESC, l.id DESC LIMIT ${limit} OFFSET ${offset}`;
  const [c] = await sql`SELECT COUNT(*)::int AS n FROM log_barang l WHERE l.created_at >= ${from}::date AND l.created_at < (${to}::date + 1) AND (${p.aksi} = '' OR l.action = ${p.aksi}) AND (${p.barang} = 0 OR l.barang_id = ${p.barang}) AND (${own} = '' OR l.username = ${own})`;
  return { rows, total: c.n };
}
