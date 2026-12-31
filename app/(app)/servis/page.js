import Link from 'next/link';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import EmptyState from '@/components/EmptyState';
import { JENIS_SERVIS, rp, tgl } from '@/lib/barang';
export const dynamic = 'force-dynamic';
export default async function Servis() {
  const [due, riwayat, [tot]] = await Promise.all([
    sql`SELECT t.barang_id, b.kode_barang, b.nama_barang, to_char(t.berikutnya, 'YYYY-MM-DD') AS berikutnya, (t.berikutnya - (now() AT TIME ZONE 'Asia/Jakarta')::date) AS sisa
      FROM (SELECT DISTINCT ON (barang_id) barang_id, berikutnya FROM servis ORDER BY barang_id, tanggal DESC, id DESC) t JOIN barang b ON b.id = t.barang_id AND b.status = 'aktif'
      WHERE t.berikutnya IS NOT NULL AND t.berikutnya <= (now() AT TIME ZONE 'Asia/Jakarta')::date + 30 ORDER BY t.berikutnya`,
    sql`SELECT s.id, s.barang_id, to_char(s.tanggal, 'YYYY-MM-DD') AS tanggal, s.jenis, s.keterangan, s.biaya::float AS biaya, s.vendor, b.kode_barang, b.nama_barang FROM servis s JOIN barang b ON b.id = s.barang_id ORDER BY s.tanggal DESC, s.id DESC LIMIT 100`,
    sql`SELECT COUNT(*)::int AS n, COALESCE(SUM(biaya), 0)::float AS biaya FROM servis`,
  ]);
  const telat = due.filter((d) => d.sisa < 0).length;
  return (
    <>
      <PageTop title="Servis & Perawatan" subtitle="Jadwal dan riwayat servis barang"><Link className="btn o" href="/laporan?type=servis">Laporan Servis</Link></PageTop>
      {telat > 0 && <div className="banner danger"><span>{telat} jadwal servis sudah lewat</span></div>}
      <div className="wg">
        <div className="card"><h2>Jadwal 30 Hari ke Depan</h2>{due.length ? due.map((d) => (
          <Link key={d.barang_id} className="li" href={`/data-barang/${d.barang_id}`}>
            <span><b>{d.nama_barang}</b><small>{d.kode_barang} · {tgl(d.berikutnya)}</small></span>
            {d.sisa < 0 ? <span className="b d">Terlambat {-d.sisa} hari</span> : d.sisa === 0 ? <span className="b w">Hari ini</span> : <span className="b s">{d.sisa} hari lagi</span>}
          </Link>
        )) : <div className="allgood"><span>Tidak ada jadwal servis dalam 30 hari ke depan.</span></div>}</div>
        <div className="card"><h2>Ringkasan</h2><div className="kv"><span>Total catatan servis</span><div><b>{tot.n}</b></div><span>Total biaya</span><div><b>{rp(tot.biaya)}</b></div></div>
          <p style={{ marginTop: 14, color: '#4a5e47', fontSize: 13, fontWeight: 600 }}>Catat servis dari halaman detail barang. Isi "Servis Berikutnya" agar barang muncul di jadwal ini.</p></div>
      </div>
      <div className="card"><h2>Riwayat Servis Terbaru</h2><div className="sc"><table>
        <thead><tr><th>Tanggal</th><th>Barang</th><th>Jenis</th><th>Keterangan</th><th>Vendor</th><th>Biaya</th></tr></thead>
        <tbody>{riwayat.length ? riwayat.map((r) => (
          <tr key={r.id}><td>{tgl(r.tanggal)}</td><td><Link href={`/data-barang/${r.barang_id}`}><b>{r.kode_barang}</b> {r.nama_barang}</Link></td><td>{JENIS_SERVIS[r.jenis]}</td><td>{r.keterangan || '-'}</td><td>{r.vendor || '-'}</td><td>{rp(r.biaya)}</td></tr>
        )) : <tr><td colSpan={6}><EmptyState title="Belum ada catatan servis" text="Buka detail barang untuk mencatat servis pertama." href="/data-barang" action="Buka Data Barang" /></td></tr>}</tbody>
      </table></div></div>
    </>
  );
}
