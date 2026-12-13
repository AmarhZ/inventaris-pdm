import Link from 'next/link';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import Icon from '@/components/Icon';
import CountUp from '@/components/CountUp';
import { getSession, isAdmin } from '@/lib/session';
export const dynamic = 'force-dynamic';
const waktu = (d) => new Date(d).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' });
function Bars({ data, colors }) {
  const max = Math.max(1, ...data.map((d) => d.n));
  return (
    <div className="bars" style={{ marginBottom: 26 }}>
      {data.map((d) => (
        <div key={d.label} title={`${d.label}: ${d.n}`} style={{ height: `${Math.max(4, (d.n / max) * 100)}%`, background: colors?.[d.label] }}><em>{d.n}</em><span>{d.label}</span></div>
      ))}
    </div>
  );
}
function sapaan() {
  const h = Number(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta', hour: 'numeric', hour12: false })) % 24;
  return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
}
export default async function Dashboard() {
  const s = await getSession();
  const admin = isAdmin(s);
  const [pend] = admin ? await sql`SELECT (SELECT COUNT(*) FROM mutasi WHERE status='pending')::int AS m, (SELECT COUNT(*) FROM request_barang WHERE status='pending')::int AS r` : [{ m: 0, r: 0 }];
  const [[st], kondisi, kategori, logs] = await Promise.all([
    sql`SELECT COUNT(*)::int AS total, COUNT(DISTINCT kategori)::int AS kat, COALESCE(SUM(harga*jumlah),0)::float AS nilai,
        COUNT(*) FILTER (WHERE kondisi IN ('rusak ringan','rusak berat','rusak'))::int AS rusak FROM barang WHERE status='aktif'`,
    sql`SELECT kondisi AS label, COUNT(*)::int AS n FROM barang WHERE status='aktif' GROUP BY kondisi ORDER BY n DESC`,
    sql`SELECT kategori AS label, COUNT(*)::int AS n FROM barang WHERE status='aktif' GROUP BY kategori ORDER BY n DESC`,
    sql`SELECT l.action, l.created_at, l.username, b.nama_barang FROM log_barang l
        LEFT JOIN barang b ON b.id=l.barang_id ORDER BY l.created_at DESC LIMIT 10`,
  ]);
  const cards = [['#4CAF50', 'Total Barang', st.total, '', 'box'], ['#FFC107', 'Total Kategori', st.kat, '', 'tag'], ['#2196F3', 'Total Nilai Aset', st.nilai, 'Rp ', 'wallet'], ['#dc3545', 'Barang Rusak', st.rusak, '', 'alert']];
  const kc = { baik: '#4CAF50', aktif: '#4CAF50', 'rusak ringan': '#FFC107', 'rusak berat': '#dc3545', rusak: '#dc3545', 'perlu perbaikan': '#2196F3', dipinjam: '#6f42c1' };
  const aksi = admin ? [['/data-barang/baru', 'Tambah Barang', 'plus'], ['/scan-barang', 'Scan QR', 'scan'], ['/laporan', 'Laporan', 'chart'], ['/persetujuan', 'Persetujuan', 'check']] : [['/scan-barang', 'Scan QR', 'scan'], ['/riwayat', 'Riwayat Saya', 'history']];
  const tgl = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
  return (
    <>
      <PageTop title="Dashboard" subtitle="Ringkasan aset Lazismu PDM Banyumas" />
      <section className="hero">
        <div><small>{tgl}</small><h2>{sapaan()}, {s.username}!</h2><p>{st.total} barang aktif tercatat{st.rusak > 0 ? `, ${st.rusak} perlu perhatian.` : ', semuanya dalam kondisi baik.'}</p></div>
        <div className="hero-chips"><span><b>{st.kat}</b> kategori</span><span><b>{st.rusak}</b> rusak</span></div>
      </section>
      {pend.m + pend.r > 0 && <div className="banner"><span>{pend.m + pend.r} pengajuan menunggu persetujuan: {pend.m} mutasi dan {pend.r} request barang</span><Link className="btn" href="/persetujuan">Tinjau</Link></div>}
      <div className="st">{cards.map(([c, l, v, pre, ic]) => (
        <div className="card" key={l} style={{ display: 'flex', gap: 14, alignItems: 'center' }}><div className="ic" style={{ background: c }}><Icon name={ic} size={22} /></div><div><small>{l}</small><b><CountUp value={v} prefix={pre} /></b></div></div>
      ))}</div>
      <div className="qa">{aksi.map(([h, l, ic]) => <Link key={h} href={h}><Icon name={ic} size={22} /><span>{l}</span></Link>)}</div>
      <div className="g2" style={{ marginBottom: 20 }}>
        <div className="card"><h2>Kondisi Barang</h2><Bars data={kondisi} colors={kc} /></div>
        <div className="card"><h2>Kategori Barang</h2><Bars data={kategori} /></div>
      </div>
      <div className="card"><h2>Aktivitas Terbaru</h2><div className="sc"><table>
        <thead><tr><th>Waktu</th><th>User</th><th>Aksi</th><th>Barang</th></tr></thead>
        <tbody>{logs.length ? logs.map((l, i) => (
          <tr key={i}><td>{waktu(l.created_at)}</td><td>{l.username}</td><td><span className="b s">{l.action}</span></td><td>{l.nama_barang || '-'}</td></tr>
        )) : <tr><td colSpan={4}>Belum ada aktivitas</td></tr>}</tbody>
      </table></div></div>
    </>
  );
}
