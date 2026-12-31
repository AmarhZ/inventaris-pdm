import Link from 'next/link';
import PageTop from '@/components/PageTop';
import PrintButton from '@/components/PrintButton';
import { KATEGORI, KONDISI, cap, rp } from '@/lib/barang';
import { TYPES, BULAN, getLaporan, parseParams } from '@/lib/laporan';
export const dynamic = 'force-dynamic';
const ROMAN = ['', 'I', 'II', 'III', 'IV'];
const Stat = ({ l, v }) => <div className="card"><small>{l}</small><b>{v}</b></div>;
export default async function Laporan({ searchParams }) {
  const p = parseParams(await searchParams);
  const data = await getLaporan(p.type, p);
  const T = TYPES[p.type];
  const sum = (k) => data.reduce((a, r) => a + Number(r[k] || 0), 0);
  const top = (k) => { const c = {}; data.forEach((r) => { c[r[k]] = (c[r[k]] || 0) + 1; }); const e = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return e ? e[0] : '-'; };
  const stats = {
    penyusutan: [['Nilai Perolehan', rp(sum('perolehan'))], ['Akumulasi Penyusutan', rp(sum('akumulasi'))], ['Nilai Buku', rp(sum('nilaiBuku'))], ['Habis Disusutkan', data.filter((r) => r.penuh).length]],
    servis: [['Total Servis', data.length], ['Total Biaya', rp(sum('biaya'))], ['Perbaikan', data.filter((r) => r.jenis === 'perbaikan').length], ['Barang Diservis', new Set(data.map((r) => r.kode_barang)).size]],
    triwulan: [['Total Mutasi', data.length], ['Barang Dipindah', new Set(data.map((r) => r.kode_barang)).size], ['Asal Terbanyak', top('dari_lokasi')], ['Tujuan Terbanyak', top('ke_lokasi')]],
    kategori: [['Total Kategori', data.length], ['Total Barang', sum('jumlah_barang')], ['Total Unit', sum('total_unit')], ['Total Nilai', rp(sum('total_nilai'))]],
    lokasi: [['Total Lokasi', data.length], ['Total Barang', sum('jumlah_barang')], ['Total Unit', sum('total_unit')], ['Total Nilai', rp(sum('total_nilai'))]],
    peminjaman: [['Total Peminjaman', data.length], ['Masih Dipinjam', data.filter((r) => r.status !== 'Dikembalikan').length], ['Terlambat', data.filter((r) => r.status === 'Terlambat').length], ['Dikembalikan', data.filter((r) => r.status === 'Dikembalikan').length]],
    rusak: [['Barang Rusak', data.length], ['Total Unit', sum('jumlah')], ['Total Nilai', rp(data.reduce((a, r) => a + r.harga * r.jumlah, 0))]],
    perolehan: [[`Total Barang ${p.tahun}`, sum('jumlah_barang')], [`Total Nilai ${p.tahun}`, rp(sum('total_nilai'))]],
    mutasi: [['Total Mutasi', data.length], ['Menunggu', data.filter((r) => r.status === 'pending').length], ['Disetujui', data.filter((r) => r.status === 'disetujui').length], ['Ditolak', data.filter((r) => r.status === 'ditolak').length]],
  }[p.type];
  const chart = p.type === 'kategori' ? data.map((r) => ({ l: r.kategori, v: r.total_nilai })) : p.type === 'lokasi' ? data.map((r) => ({ l: r.lokasi, v: r.total_nilai })) : p.type === 'perolehan' ? data.map((r, i) => ({ l: BULAN[i].slice(0, 3), v: r.total_nilai })) : null;
  const max = chart ? Math.max(1, ...chart.map((c) => c.v)) : 1;
  const qs = new URLSearchParams({ type: p.type, tahun: p.tahun, triwulan: p.triwulan, kategori: p.kategori, kondisi: p.kondisi }).toString();
  const years = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i);
  const showKat = !['mutasi', 'peminjaman', 'triwulan', 'servis'].includes(p.type), showKon = p.type === 'kategori' || p.type === 'rusak', showYear = ['perolehan', 'mutasi', 'peminjaman', 'triwulan', 'servis'].includes(p.type);
  return (
    <>
      <PageTop title="Laporan Inventaris" subtitle="Buat, cetak, dan ekspor laporan">
        {p.type === 'penyusutan' && <Link className="btn o noprint" href="/laporan/pengaturan">Atur Umur Ekonomis</Link>}<a className="btn noprint" href={`/laporan/export?${qs}`}>Ekspor Excel (CSV)</a><PrintButton />
      </PageTop>
      <div className="card">
        <div className="tabs noprint">{Object.entries(TYPES).map(([k, t]) => <Link key={k} href={`/laporan?type=${k}`} className={p.type === k ? 'on' : ''}>{t.label}</Link>)}</div>
        <form method="get" className="fl noprint" style={{ gridTemplateColumns: 'repeat(3,1fr) auto' }}>
          <input type="hidden" name="type" value={p.type} />
          {showYear ? <select name="tahun" defaultValue={p.tahun}>{years.map((y) => <option key={y}>{y}</option>)}</select> : <span />}
          {p.type === 'triwulan' ? <select name="triwulan" defaultValue={p.triwulan}>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>Triwulan {ROMAN[n]}</option>)}</select> : showKat ? <select name="kategori" defaultValue={p.kategori}><option value="">Semua Kategori</option>{KATEGORI.map((k) => <option key={k}>{k}</option>)}</select> : <span />}
          {showKon ? <select name="kondisi" defaultValue={p.kondisi}><option value="">Semua Kondisi</option>{KONDISI.map((k) => <option key={k} value={k}>{cap(k)}</option>)}</select> : <span />}
          <button className="btn o">Filter</button>
        </form>
        <h2 className="print-title">{p.type === 'triwulan' ? `Laporan Mutasi Barang Triwulan ${ROMAN[p.triwulan]} ${p.tahun}` : `${T.label}${showYear ? ` ${p.tahun}` : ''}`} — Aset Lazismu PDM Banyumas</h2>
        <div className="st">{stats.map(([l, v]) => <Stat key={l} l={l} v={v} />)}</div>
        {chart && chart.length > 0 && <div className="bars" style={{ margin: '10px 0 40px' }}>{chart.map((c) => <div key={c.l} title={rp(c.v)} style={{ height: `${Math.max(3, (c.v / max) * 100)}%` }}><span>{c.l}</span></div>)}</div>}
        <div className="sc"><table>
          <thead><tr>{T.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{data.length ? data.map((r, i) => <tr key={i}>{T.row(r, true).map((c, j) => <td key={j}>{c}</td>)}</tr>) : <tr><td colSpan={T.head.length} style={{ textAlign: 'center', color: '#5c6b5c' }}>Tidak ada data. Ubah filter atau pilih laporan lain.</td></tr>}</tbody>
        </table></div>
        {p.type === 'triwulan' && (() => {
          const m = {}; data.forEach((r) => { (m[r.dari_lokasi] ||= { k: 0, m: 0 }).k++; (m[r.ke_lokasi] ||= { k: 0, m: 0 }).m++; });
          const hari = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
          return (<>
            {data.length > 0 && <div style={{ marginTop: 24 }}><h2>Ringkasan per Lokasi</h2><div className="sc"><table>
              <thead><tr><th>Lokasi</th><th>Barang Keluar</th><th>Barang Masuk</th><th>Selisih</th></tr></thead>
              <tbody>{Object.entries(m).map(([n, v]) => <tr key={n}><td>{n}</td><td>{v.k}</td><td>{v.m}</td><td>{v.m - v.k > 0 ? '+' : ''}{v.m - v.k}</td></tr>)}</tbody></table></div></div>}
            <div className="ttd"><div>Mengetahui,<br />Ketua / Admin<br /><br /><br /><u>(................................)</u></div><div>Banyumas, {hari}<br />Petugas Inventaris<br /><br /><br /><u>(................................)</u></div></div>
          </>);
        })()}
      </div>
    </>
  );
}
