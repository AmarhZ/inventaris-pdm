import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageTop from '@/components/PageTop';
import PrintButton from '@/components/PrintButton';
import UrlQr from '@/components/UrlQr';
import { getKir, kelompok } from '@/lib/kir';
import { cap, rp, tgl } from '@/lib/barang';
export const dynamic = 'force-dynamic';
export default async function Kir({ params }) {
  const { id } = await params;
  const k = await getKir(id);
  if (!k) notFound();
  const { lok, rows } = k;
  const unit = rows.reduce((a, r) => a + r.jumlah, 0), nilai = rows.reduce((a, r) => a + r.harga * r.jumlah, 0);
  const grp = { Baik: 0, 'Kurang baik': 0, 'Rusak berat': 0 };
  rows.forEach((r) => { grp[kelompok(r.kondisi)] += r.jumlah; });
  const hari = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
  return (
    <div className="kirpage noheader">
      <PageTop title="KIR Ruangan" subtitle={lok.nama}>
        <Link className="btn o noprint" href="/kir">Kembali</Link>
        <a className="btn o noprint" href={`/kir/${id}/export`}>Ekspor CSV</a>
        <PrintButton />
      </PageTop>
      <div className="card">
        <div className="kir-head"><small>LAZISMU PDM BANYUMAS</small><h1>KARTU INVENTARIS RUANGAN (KIR)</h1></div>
        <div className="kir-meta">
          <div className="kv"><span>Ruangan</span><b>{lok.nama}</b><span>Penanggung jawab</span><div>{lok.penanggung_jawab || '................................'}</div><span>Per tanggal</span><div>{hari}</div>
            <span>Jumlah</span><div>{rows.length} jenis · {unit} unit · {rp(nilai)}</div>
            <span>Kondisi</span><div>Baik {grp.Baik} · Kurang baik {grp['Kurang baik']} · Rusak berat {grp['Rusak berat']}</div></div>
          <UrlQr path={`/kir/${id}`} />
        </div>
        <div className="sc" style={{ marginTop: 18 }}><table>
          <thead><tr><th>No</th><th>Kode</th><th>Nama Barang</th><th>Kategori</th><th>Tgl Perolehan</th><th>Jumlah</th><th>Kondisi</th><th>Harga Satuan</th><th>Nilai</th><th>Keterangan</th></tr></thead>
          <tbody>{rows.length ? rows.map((r, i) => (
            <tr key={r.id}><td>{i + 1}</td><td><b>{r.kode_barang}</b></td><td>{r.nama_barang}</td><td>{r.kategori}</td><td>{tgl(r.tgl)}</td><td>{r.jumlah} {r.unit}</td><td>{cap(r.kondisi)}</td><td>{rp(r.harga)}</td><td>{rp(r.harga * r.jumlah)}</td><td>{r.dipinjam > 0 ? `Dipinjam ${r.dipinjam}` : ''}</td></tr>
          )) : <tr><td colSpan={10} style={{ textAlign: 'center', color: '#5c6b5c' }}>Belum ada barang di ruangan ini</td></tr>}</tbody>
          {rows.length > 0 && <tfoot><tr><td colSpan={5}><b>Total</b></td><td><b>{unit}</b></td><td colSpan={2} /><td><b>{rp(nilai)}</b></td><td /></tr></tfoot>}
        </table></div>
        <div className="ttd"><div>Mengetahui,<br />Ketua / Admin<br /><br /><br /><u>(................................)</u></div><div>Banyumas, {hari}<br />Penanggung Jawab Ruangan<br /><br /><br /><u>({lok.penanggung_jawab || '................................'})</u></div></div>
      </div>
    </div>
  );
}
