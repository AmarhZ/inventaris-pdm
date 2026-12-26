import Link from 'next/link';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import ConfirmForm from '@/components/ConfirmForm';
import EmptyState from '@/components/EmptyState';
import { getSession, isAdmin } from '@/lib/session';
import { tgl } from '@/lib/barang';
import { kembalikan, perpanjang } from './actions';
export const dynamic = 'force-dynamic';
export default async function Peminjaman({ searchParams }) {
  const sp = await searchParams, s = await getSession(), admin = isAdmin(s);
  const tab = ['terlambat', 'riwayat'].includes(sp.tab) ? sp.tab : 'aktif';
  const own = admin ? '' : s.username;
  const [c] = await sql`SELECT COUNT(*) FILTER (WHERE tgl_kembali IS NULL)::int AS a, COUNT(*) FILTER (WHERE tgl_kembali IS NULL AND tenggat < (now() AT TIME ZONE 'Asia/Jakarta')::date)::int AS t,
    COUNT(*) FILTER (WHERE tgl_kembali IS NOT NULL)::int AS r FROM peminjaman WHERE (${own} = '' OR dicatat_oleh = ${own})`;
  const rows = await sql`SELECT p.id, p.peminjam, p.jumlah, p.dicatat_oleh, p.catatan, p.tgl_kembali, to_char(p.tgl_pinjam, 'YYYY-MM-DD') AS tgl_pinjam, to_char(p.tenggat, 'YYYY-MM-DD') AS tenggat,
      ((now() AT TIME ZONE 'Asia/Jakarta')::date - p.tenggat) AS telat, b.kode_barang, b.nama_barang
    FROM peminjaman p JOIN barang b ON b.id = p.barang_id
    WHERE (${own} = '' OR p.dicatat_oleh = ${own}) AND (CASE WHEN ${tab} = 'riwayat' THEN p.tgl_kembali IS NOT NULL
      WHEN ${tab} = 'terlambat' THEN p.tgl_kembali IS NULL AND p.tenggat < (now() AT TIME ZONE 'Asia/Jakarta')::date ELSE p.tgl_kembali IS NULL END)
    ORDER BY (CASE WHEN ${tab} = 'riwayat' THEN p.tgl_kembali END) DESC NULLS LAST, p.tenggat, p.id LIMIT 100`;
  const tabs = [['aktif', `Aktif (${c.a})`], ['terlambat', `Terlambat (${c.t})`], ['riwayat', `Riwayat (${c.r})`]];
  return (
    <>
      <PageTop title="Peminjaman" subtitle={admin ? 'Semua peminjaman barang' : 'Peminjaman yang Anda catat'}><Link className="btn" href="/scan-barang">Pinjam via Scan</Link></PageTop>
      {c.t > 0 && <div className="banner danger"><span>{c.t} peminjaman melewati tenggat dan belum dikembalikan</span>{tab !== 'terlambat' && <Link className="btn" href="/peminjaman?tab=terlambat">Lihat</Link>}</div>}
      <div className="card">
        <div className="tabs">{tabs.map(([k, l]) => <Link key={k} href={`/peminjaman?tab=${k}`} className={tab === k ? 'on' : ''}>{l}</Link>)}</div>
        <div className="sc"><table>
          <thead><tr><th>Barang</th><th>Peminjam</th><th>Jml</th><th>Dipinjam</th><th>Tenggat</th><th>{tab === 'riwayat' ? 'Dikembalikan' : 'Status'}</th><th>Dicatat</th>{tab !== 'riwayat' && <th>Aksi</th>}</tr></thead>
          <tbody>{rows.length ? rows.map((r) => (
            <tr key={r.id}>
              <td><b>{r.kode_barang}</b><br />{r.nama_barang}</td><td>{r.peminjam}{r.catatan && <><br /><small style={{ color: '#5c6b5c' }}>{r.catatan}</small></>}</td><td>{r.jumlah}</td><td>{tgl(r.tgl_pinjam)}</td><td>{tgl(r.tenggat)}</td>
              <td>{r.tgl_kembali ? new Date(r.tgl_kembali).toLocaleDateString('id-ID') : r.telat > 0 ? <span className="b d">Terlambat {r.telat} hari</span> : r.telat === 0 ? <span className="b w">Jatuh tempo hari ini</span> : <span className="b s">Dipinjam</span>}</td>
              <td>{r.dicatat_oleh}</td>
              {tab !== 'riwayat' && <td style={{ display: 'flex', gap: 6 }}>
                <ConfirmForm action={kembalikan.bind(null, r.id)} message={`Tandai ${r.nama_barang} sudah dikembalikan?`} className="btn">Kembalikan</ConfirmForm>
                <ConfirmForm action={perpanjang.bind(null, r.id)} message="Perpanjang tenggat 7 hari?" className="btn o">+7 hari</ConfirmForm>
              </td>}
            </tr>
          )) : <tr><td colSpan={tab === 'riwayat' ? 7 : 8}><EmptyState title={tab === 'terlambat' ? 'Tidak ada peminjaman terlambat' : tab === 'riwayat' ? 'Belum ada riwayat peminjaman' : 'Tidak ada peminjaman aktif'} text="Catat peminjaman dari halaman Scan Barang." href="/scan-barang" action="Buka Scan Barang" /></td></tr>}</tbody>
        </table></div>
      </div>
    </>
  );
}
