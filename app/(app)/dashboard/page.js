import Link from 'next/link';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import Icon from '@/components/Icon';
import CountUp from '@/components/CountUp';
import { getSession, isAdmin } from '@/lib/session';
import { badge, cap, hariIni, tgl } from '@/lib/barang';
import { countServisJatuhTempo, getCfgSusut } from '@/lib/barang.server';
import { totalBuku } from '@/lib/susut';
export const dynamic = 'force-dynamic';
const waktu = (d) => new Date(d).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' });
const KAT = { Elektronik: ['#2196F3', 'laptop'], Mebler: ['#8D6E63', 'chair'], Kendaraan: ['#FF7043', 'car'], 'Pecah belah': ['#9C27B0', 'cup'], Kebersihan: ['#26A69A', 'broom'] };
const KC = { baik: '#4CAF50', aktif: '#4CAF50', 'rusak ringan': '#FFC107', 'rusak berat': '#dc3545', rusak: '#dc3545', 'perlu perbaikan': '#2196F3', dipinjam: '#6f42c1' };
const TIPS = ['Scan QR barang setiap kali dipinjam atau dikembalikan agar statusnya selalu terbaru.', 'Perbarui kondisi barang yang rusak segera, supaya laporan perbaikan akurat.', 'Gunakan fitur mutasi saat memindahkan barang, jangan hanya memindahkannya secara fisik.', 'Cetak label QR dan tempel di tempat yang mudah dipindai.', 'Cek halaman Riwayat secara berkala untuk melihat siapa mengubah apa.', 'Barang yang sudah tidak dipakai sebaiknya dinonaktifkan, bukan dibiarkan tercatat aktif.', 'Beri nama barang yang spesifik, misalnya "Laptop Dell XPS 13", bukan sekadar "Laptop".', 'Lakukan pengecekan fisik barang minimal setahun sekali.'];
const jt = (n) => (n >= 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' M' : n >= 1e6 ? Math.round(n / 1e6) + ' jt' : Math.round(n / 1e3) + ' rb');
function sapaan() {
  const h = Number(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta', hour: 'numeric', hour12: false })) % 24;
  return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
}
function Bars({ data }) {
  const max = Math.max(1, ...data.map((d) => d.n));
  return (
    <div className="bars" style={{ marginBottom: 26 }}>
      {data.map((d) => <div key={d.label} title={`${d.label}: ${d.n}`} style={{ height: `${Math.max(4, (d.n / max) * 100)}%` }}><em>{d.n}</em><span>{d.label}</span></div>)}
    </div>
  );
}
function Donut({ data, total }) {
  const R = 52, C = 2 * Math.PI * R; let acc = 0;
  return (
    <div className="donut">
      <svg width="150" height="150" viewBox="0 0 150 150" role="img" aria-label="Komposisi kondisi barang">
        <circle cx="75" cy="75" r={R} fill="none" stroke="#E4ECE0" strokeWidth="22" />
        <g transform="rotate(-90 75 75)">{data.map((d, i) => { const len = (d.n / Math.max(1, total)) * C, off = acc; acc += len;
          return <circle key={d.label} className="seg" cx="75" cy="75" r={R} fill="none" stroke={KC[d.label] || '#9aa'} strokeWidth="22" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} style={{ '--C': C, animationDelay: `${i * 0.12}s` }} />; })}</g>
        <text x="75" y="76" className="ctr">{total}</text><text x="75" y="94" className="ctr2">barang</text>
      </svg>
      <div className="lg2">{data.map((d) => <span key={d.label}><i style={{ background: KC[d.label] || '#9aa' }} />{cap(d.label)}<b>{d.n}</b></span>)}</div>
    </div>
  );
}
function Tren({ data }) {
  const max = Math.max(...data.map((d) => d.v), 0);
  if (!max) return <p style={{ color: '#5c6b5c', fontWeight: 600 }}>Belum ada data perolehan aset.</p>;
  const pts = data.map((d, i) => [24 + i * 63, 96 - (d.v / max) * 70]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  return (
    <svg className="spark" viewBox="0 0 300 130" role="img" aria-label="Nilai perolehan aset per tahun">
      <path className="area" d={`${line} L${pts[pts.length - 1][0]},104 L${pts[0][0]},104 Z`} fill="rgba(76,175,80,.18)" />
      <path className="ln" pathLength="1" d={line} fill="none" stroke="#2E7D32" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p, i) => <g key={i}><circle cx={p[0]} cy={p[1]} r="4.5" fill="#FFC107" stroke="#14451A" strokeWidth="2" />
        {data[i].v > 0 && <text x={p[0]} y={p[1] - 10} className="sv">{jt(data[i].v)}</text>}<text x={p[0]} y="122" className="sx">{data[i].y}</text></g>)}
    </svg>
  );
}
export default async function Dashboard() {
  const s = await getSession();
  const admin = isAdmin(s);
  const own = admin ? '' : s.username;
  const cy = new Date().getFullYear();
  const [pend] = admin ? await sql`SELECT (SELECT COUNT(*) FROM mutasi WHERE status='pending')::int AS m, (SELECT COUNT(*) FROM request_barang WHERE status='pending')::int AS r` : [{ m: 0, r: 0 }];
  const [[st], kondisi, kategori, lokasi, perhatian, terbaru, tren, logs, pinjamList, [pj], opnameRun, semuaBarang, cfgS] = await Promise.all([
    sql`SELECT COUNT(*)::int AS total, COUNT(DISTINCT kategori)::int AS kat, COALESCE(SUM(harga*jumlah),0)::float AS nilai,
        COUNT(*) FILTER (WHERE kondisi IN ('rusak ringan','rusak berat','rusak'))::int AS rusak, COUNT(*) FILTER (WHERE kondisi IN ('baik','aktif'))::int AS sehat FROM barang WHERE status='aktif'`,
    sql`SELECT kondisi AS label, COUNT(*)::int AS n FROM barang WHERE status='aktif' GROUP BY kondisi ORDER BY n DESC`,
    sql`SELECT kategori AS label, COUNT(*)::int AS n FROM barang WHERE status='aktif' GROUP BY kategori ORDER BY n DESC`,
    sql`SELECT COALESCE(l.nama,'Belum diatur') AS label, COUNT(b.id)::int AS n FROM barang b LEFT JOIN lokasi l ON l.id=b.lokasi_id WHERE b.status='aktif' GROUP BY 1 ORDER BY n DESC LIMIT 6`,
    sql`SELECT id, kode_barang, nama_barang, kategori, kondisi FROM barang WHERE status='aktif' AND kondisi IN ('rusak ringan','rusak berat','rusak','perlu perbaikan')
        ORDER BY CASE kondisi WHEN 'rusak berat' THEN 1 WHEN 'rusak' THEN 2 WHEN 'rusak ringan' THEN 3 ELSE 4 END, updated_at DESC LIMIT 5`,
    sql`SELECT b.id, b.kode_barang, b.nama_barang, b.kategori, l.nama AS lokasi, b.created_at FROM barang b LEFT JOIN lokasi l ON l.id=b.lokasi_id WHERE b.status='aktif' ORDER BY b.created_at DESC, b.id DESC LIMIT 5`,
    sql`SELECT EXTRACT(YEAR FROM tanggal_pembelian)::int AS y, COALESCE(SUM(harga*jumlah),0)::float AS v FROM barang WHERE status='aktif' GROUP BY 1`,
    sql`SELECT l.action, l.created_at, l.username, b.nama_barang FROM log_barang l LEFT JOIN barang b ON b.id=l.barang_id ORDER BY l.created_at DESC LIMIT 10`,
    sql`SELECT p.id, p.peminjam, p.jumlah, to_char(p.tenggat, 'YYYY-MM-DD') AS tenggat, ((now() AT TIME ZONE 'Asia/Jakarta')::date - p.tenggat) AS telat, b.nama_barang FROM peminjaman p JOIN barang b ON b.id = p.barang_id
        WHERE p.tgl_kembali IS NULL AND (${own} = '' OR p.dicatat_oleh = ${own}) ORDER BY p.tenggat, p.id LIMIT 5`,
    sql`SELECT COUNT(*)::int AS n, COUNT(*) FILTER (WHERE tenggat < (now() AT TIME ZONE 'Asia/Jakarta')::date)::int AS telat FROM peminjaman WHERE tgl_kembali IS NULL AND (${own} = '' OR dicatat_oleh = ${own})`,
    sql`SELECT o.id, o.nama, COUNT(i.id) FILTER (WHERE i.status <> 'salah_lokasi')::int AS total, COUNT(*) FILTER (WHERE i.status = 'ditemukan')::int AS ok FROM opname o LEFT JOIN opname_item i ON i.opname_id = o.id WHERE o.status = 'berjalan' GROUP BY o.id ORDER BY o.created_at DESC LIMIT 3`,
    sql`SELECT kategori, harga::float AS harga, jumlah, to_char(tanggal_pembelian, 'YYYY-MM-DD') AS tgl FROM barang WHERE status = 'aktif'`,
    getCfgSusut(),
  ]);
  const servisDue = admin ? await countServisJatuhTempo() : 0;
  const nilaiBuku = totalBuku(semuaBarang, cfgS, hariIni());
  const years = Array.from({ length: 5 }, (_, i) => cy - 4 + i).map((y) => ({ y, v: tren.find((t) => t.y === y)?.v || 0 }));
  const pct = st.total ? Math.round((st.sehat / st.total) * 100) : 0;
  const maxLok = Math.max(1, ...lokasi.map((l) => l.n));
  const cards = [['#4CAF50', 'Total Barang', st.total, '', 'box'], ['#FFC107', 'Total Kategori', st.kat, '', 'tag'], ['#2196F3', 'Total Nilai Aset', st.nilai, 'Rp ', 'wallet'], ['#8D6E63', 'Nilai Buku', nilaiBuku, 'Rp ', 'chart'], ['#dc3545', 'Barang Rusak', st.rusak, '', 'alert']];
  const aksi = admin ? [['/data-barang/baru', 'Tambah Barang', 'plus'], ['/scan-barang', 'Scan QR', 'scan'], ['/laporan', 'Laporan', 'chart'], ['/persetujuan', 'Persetujuan', 'check']] : [['/scan-barang', 'Scan QR', 'scan'], ['/riwayat', 'Riwayat Saya', 'history']];
  const tglHero = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
  const tip = TIPS[Math.floor(Math.random() * TIPS.length)];
  return (
    <>
      <PageTop title="Dashboard" subtitle="Ringkasan aset Lazismu PDM Banyumas" />
      <section className="hero">
        <div><small>{tglHero}</small><h2>{sapaan()}, {s.username}!</h2><p>{st.total} barang aktif tercatat{st.rusak > 0 ? `, ${st.rusak} perlu perhatian.` : ', semuanya dalam kondisi baik.'}</p></div>
        <div className="hero-chips"><span><b>{pct}%</b> kondisi baik</span><span><b>{st.kat}</b> kategori</span><span><b>{st.rusak}</b> rusak</span><span><b>{pj.n}</b> dipinjam</span></div>
      </section>
      {pend.m + pend.r > 0 && <div className="banner"><span>{pend.m + pend.r} pengajuan menunggu persetujuan: {pend.m} mutasi dan {pend.r} request barang</span><Link className="btn" href="/persetujuan">Tinjau</Link></div>}
      {pj.telat > 0 && <div className="banner danger"><span>{pj.telat} peminjaman melewati tenggat dan belum dikembalikan</span><Link className="btn" href="/peminjaman?tab=terlambat">Lihat</Link></div>}
      {servisDue > 0 && <div className="banner danger"><span>{servisDue} jadwal servis sudah jatuh tempo</span><Link className="btn" href="/servis">Lihat</Link></div>}
      <div className="st">{cards.map(([c, l, v, pre, ic]) => (
        <div className="card" key={l} style={{ display: 'flex', gap: 14, alignItems: 'center' }}><div className="ic" style={{ background: c }}><Icon name={ic} size={22} /></div><div><small>{l}</small><b><CountUp value={v} prefix={pre} /></b></div></div>
      ))}</div>
      <div className="qa">{aksi.map(([h, l, ic]) => <Link key={h} href={h}><Icon name={ic} size={22} /><span>{l}</span></Link>)}</div>
      <div className="wg">
        <div className="card"><h2>Kondisi Barang</h2><Donut data={kondisi} total={st.total} /></div>
        <div className="card"><h2>Sebaran Lokasi</h2>{lokasi.length ? lokasi.map((l) => (
          <div className="hb" key={l.label}><div><span>{l.label}</span><span>{l.n} barang</span></div><div className="tr"><i style={{ width: `${(l.n / maxLok) * 100}%` }} /></div></div>
        )) : <p>Belum ada data.</p>}</div>
      </div>
      <div className="wg">
        <div className="card"><h2>Perlu Perhatian</h2>{perhatian.length ? perhatian.map((b) => (
          <Link className="li" key={b.id} href={admin ? `/data-barang/${b.id}` : `/scan-barang?kode=${b.kode_barang}`}>
            <span className="ci" style={{ background: KAT[b.kategori]?.[0] || '#2E7D32' }}><Icon name={KAT[b.kategori]?.[1] || 'box'} size={18} /></span>
            <span><b>{b.nama_barang}</b><small>{b.kode_barang} · {b.kategori}</small></span><span className={`b ${badge(b.kondisi)}`}>{cap(b.kondisi)}</span>
          </Link>
        )) : <div className="allgood"><Icon name="check" size={26} /><span>Semua barang dalam kondisi baik. Kerja bagus!</span></div>}</div>
        <div className="card"><h2>Barang Terbaru</h2>{terbaru.length ? terbaru.map((b) => (
          <Link className="li" key={b.id} href={admin ? `/data-barang/${b.id}` : `/scan-barang?kode=${b.kode_barang}`}>
            <span className="ci" style={{ background: KAT[b.kategori]?.[0] || '#2E7D32' }}><Icon name={KAT[b.kategori]?.[1] || 'box'} size={18} /></span>
            <span><b>{b.nama_barang}</b><small>{b.kode_barang} · {b.lokasi || 'Belum diatur'}</small></span><small style={{ marginLeft: 'auto' }}>{new Date(b.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</small>
          </Link>
        )) : <p>Belum ada barang.</p>}</div>
      </div>
      <div className="wg">
        <div className="card"><h2>{admin ? 'Sedang Dipinjam' : 'Pinjaman Saya'}</h2>{pinjamList.length ? pinjamList.map((p) => (
          <Link className="li" key={p.id} href="/peminjaman"><span className="ci" style={{ background: '#2E7D32' }}><Icon name="loan" size={18} /></span>
            <span><b>{p.nama_barang}</b><small>{p.peminjam} · {p.jumlah} unit · tenggat {tgl(p.tenggat)}</small></span>
            {p.telat > 0 ? <span className="b d">Terlambat {p.telat} hari</span> : p.telat === 0 ? <span className="b w">Hari ini</span> : <span className="b s">{-p.telat} hari lagi</span>}</Link>
        )) : <div className="allgood"><Icon name="check" size={26} /><span>Tidak ada peminjaman aktif.</span></div>}</div>
        <div className="card"><h2>Stok Opname Berjalan</h2>{opnameRun.length ? opnameRun.map((o) => (
          <Link className="li" key={o.id} href={`/opname/${o.id}`}><span className="ci" style={{ background: '#2E7D32' }}><Icon name="clip" size={18} /></span>
            <span><b>{o.nama}</b><small>{o.ok} dari {o.total} ditemukan</small></span><span className="b w">{o.total ? Math.round((o.ok / o.total) * 100) : 0}%</span></Link>
        )) : <p style={{ color: '#5c6b5c', fontWeight: 600 }}>Tidak ada sesi opname yang berjalan.</p>}</div>
      </div>
      <div className="wg">
        <div className="card"><h2>Nilai Perolehan Aset per Tahun</h2><Tren data={years} /></div>
        <div className="card"><h2>Kategori Barang</h2><Bars data={kategori} /></div>
      </div>
      <div className="tip"><span className="ci"><Icon name="bulb" size={22} /></span><span><b>Tips inventaris</b><br />{tip}</span></div>
      <div className="card"><h2>Aktivitas Terbaru</h2><div className="sc"><table>
        <thead><tr><th>Waktu</th><th>User</th><th>Aksi</th><th>Barang</th></tr></thead>
        <tbody>{logs.length ? logs.map((l, i) => (
          <tr key={i}><td>{waktu(l.created_at)}</td><td>{l.username}</td><td><span className="b s">{l.action}</span></td><td>{l.nama_barang || '-'}</td></tr>
        )) : <tr><td colSpan={4}>Belum ada aktivitas</td></tr>}</tbody>
      </table></div></div>
    </>
  );
}
