import Link from 'next/link';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import EmptyState from '@/components/EmptyState';
import { getSession, isAdmin } from '@/lib/session';
import { AKSI, AKSI_BADGE, parseRiwayat, queryRiwayat } from '@/lib/riwayat';
import { waktu } from '@/lib/barang';
export const dynamic = 'force-dynamic';
const PER = 20;
export default async function Riwayat({ searchParams }) {
  const sp = await searchParams, p = parseRiwayat(sp), s = await getSession();
  const own = isAdmin(s) ? '' : s.username;
  const [{ rows, total }, barang] = await Promise.all([queryRiwayat(p, own, PER, (p.page - 1) * PER), sql`SELECT id, kode_barang, nama_barang FROM barang ORDER BY kode_barang`]);
  const pages = Math.max(1, Math.ceil(total / PER));
  const qs = (n) => new URLSearchParams({ mulai: p.mulai, sampai: p.sampai, aksi: p.aksi, barang: p.barang || '', page: n }).toString();
  const exp = new URLSearchParams({ mulai: p.mulai, sampai: p.sampai, aksi: p.aksi, barang: p.barang || '' }).toString();
  return (
    <>
      <PageTop title="Riwayat Aktivitas" subtitle={own ? 'Aktivitas Anda' : 'Semua perubahan barang, mutasi, dan request'}><span className="b s" style={{ padding: '8px 14px' }}>{total} catatan</span></PageTop>
      <div className="card">
        <form method="get" className="fl noprint" style={{ gridTemplateColumns: '1fr 1fr 1fr 1.4fr auto auto' }}>
          <input type="date" name="mulai" defaultValue={p.mulai} aria-label="Dari tanggal" /><input type="date" name="sampai" defaultValue={p.sampai} aria-label="Sampai tanggal" />
          <select name="aksi" defaultValue={p.aksi}><option value="">Semua Aksi</option>{AKSI.map((a) => <option key={a}>{a}</option>)}</select>
          <select name="barang" defaultValue={p.barang || ''}><option value="">Semua Barang</option>{barang.map((b) => <option key={b.id} value={b.id}>{b.kode_barang} - {b.nama_barang}</option>)}</select>
          <button className="btn o">Filter</button><a className="btn" href={`/riwayat/export?${exp}`}>Ekspor CSV</a>
        </form>
        <div className="sc"><table>
          <thead><tr><th>Waktu</th><th>User</th><th>Aksi</th><th>Barang</th><th>Keterangan</th></tr></thead>
          <tbody>{rows.length ? rows.map((r) => (
            <tr key={r.id}><td>{waktu(r.created_at)}</td><td>{r.username}</td><td><span className={`b ${AKSI_BADGE(r.action)}`}>{r.action}</span></td><td>{r.nama_barang || '-'}</td><td>{r.keterangan}</td></tr>
          )) : <tr><td colSpan={5}><EmptyState title="Tidak ada catatan untuk filter ini" text="Coba ubah rentang tanggal, aksi, atau barang." /></td></tr>}</tbody>
        </table></div>
        {pages > 1 && <div className="pager">
          {p.page > 1 && <Link className="btn o" href={`/riwayat?${qs(p.page - 1)}`}>‹</Link>}
          <span className="btn" style={{ boxShadow: 'none' }}>{p.page} / {pages}</span>
          {p.page < pages && <Link className="btn o" href={`/riwayat?${qs(p.page + 1)}`}>›</Link>}
        </div>}
      </div>
    </>
  );
}
