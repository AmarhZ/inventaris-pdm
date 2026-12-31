import Link from 'next/link';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import EmptyState from '@/components/EmptyState';
import { getSession } from '@/lib/session';
import { KATEGORI, KONDISI, badge, cap, rp } from '@/lib/barang';
export const dynamic = 'force-dynamic';
export default async function DataBarang({ searchParams }) {
  const sp = await searchParams;
  const show = ['inactive', 'all'].includes(sp.show) ? sp.show : 'active';
  const q = (sp.q || '').trim(), kat = KATEGORI.includes(sp.kategori) ? sp.kategori : '', kon = KONDISI.includes(sp.kondisi) ? sp.kondisi : '';
  const sf = show === 'active' ? 'aktif' : show === 'inactive' ? 'tidak_aktif' : '';
  const like = `%${q}%`;
  const [rows, [c]] = await Promise.all([
    sql`SELECT b.id, b.kode_barang, b.nama_barang, b.kategori, b.jumlah, b.unit, b.harga, b.kondisi, b.status, l.nama AS lokasi, (SELECT COALESCE(SUM(p.jumlah), 0)::int FROM peminjaman p WHERE p.barang_id = b.id AND p.tgl_kembali IS NULL) AS dipinjam, (SELECT f.url FROM barang_foto f WHERE f.barang_id = b.id ORDER BY f.id LIMIT 1) AS foto FROM barang b LEFT JOIN lokasi l ON l.id = b.lokasi_id
        WHERE (${sf} = '' OR status = ${sf}) AND (${q} = '' OR nama_barang ILIKE ${like} OR kode_barang ILIKE ${like} OR vendor ILIKE ${like})
        AND (${kat} = '' OR kategori = ${kat}) AND (${kon} = '' OR kondisi = ${kon}) ORDER BY b.created_at DESC`,
    sql`SELECT COUNT(*) FILTER (WHERE status='aktif')::int AS a, COUNT(*) FILTER (WHERE status='tidak_aktif')::int AS n, COUNT(*)::int AS t FROM barang`,
  ]);
  const s = await getSession();
  const tabs = [['active', `Aktif (${c.a})`], ['inactive', `Nonaktif (${c.n})`], ['all', `Semua (${c.t})`]];
  return (
    <>
      <PageTop title="Data Barang" subtitle="Kelola inventaris barang"><Link className="btn o" href={`/label?${new URLSearchParams({ q, kategori: kat, pilih: 'semua' })}`}>Cetak Label</Link><Link className="btn" href="/data-barang/baru">+ Tambah Barang</Link></PageTop>
      <div className="card">
        <form className="fl" method="get">
          <input type="hidden" name="show" value={show} />
          <input name="q" defaultValue={q} placeholder="Cari nama, kode, atau vendor" />
          <select name="kategori" defaultValue={kat}><option value="">Semua Kategori</option>{KATEGORI.map((k) => <option key={k}>{k}</option>)}</select>
          <select name="kondisi" defaultValue={kon}><option value="">Semua Kondisi</option>{KONDISI.map((k) => <option key={k} value={k}>{cap(k)}</option>)}</select>
          <button className="btn o" style={{ cursor: 'pointer' }}>Terapkan</button>
        </form>
        <div className="tabs">{tabs.map(([k, l]) => <Link key={k} href={`/data-barang?show=${k}`} className={show === k ? 'on' : ''}>{l}</Link>)}</div>
        <div className="sc"><table>
          <thead><tr><th>Kode</th><th>Nama Barang</th><th>Kategori</th><th>Jumlah</th><th>Harga</th><th>Lokasi</th><th>Kondisi</th><th>Aksi</th></tr></thead>
          <tbody>{rows.length ? rows.map((r) => (
            <tr key={r.id}>
              <td><b>{r.kode_barang}</b>{r.status !== 'aktif' && <> <span className="b d">Nonaktif</span></>}</td>
              <td>{r.foto && <img className="thumb" src={r.foto} alt="" loading="lazy" />}{r.nama_barang}{r.dipinjam > 0 && <> <span className="b w">Dipinjam {r.dipinjam}</span></>}</td><td>{r.kategori}</td><td>{r.jumlah} {r.unit}</td><td>{rp(r.harga)}</td>
              <td>{r.lokasi || '-'}</td><td><span className={`b ${badge(r.kondisi)}`}>{cap(r.kondisi)}</span></td>
              <td><Link className="btn o" style={{ padding: '6px 12px' }} href={`/data-barang/${r.id}`}>Detail</Link></td>
            </tr>
          )) : <tr><td colSpan={8}><EmptyState title="Tidak ada data barang" text="Ubah filter pencarian atau tambahkan barang baru." href="/data-barang/baru" action="Tambah Barang" /></td></tr>}</tbody>
        </table></div>
      </div>
    </>
  );
}
