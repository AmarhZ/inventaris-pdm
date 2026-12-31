import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import QrCode from '@/components/QrCode';
import ConfirmForm from '@/components/ConfirmForm';
import FotoUpload from '@/components/FotoUpload';
import ServisForm from '@/components/ServisForm';
import { getSession } from '@/lib/session';
import { getBarang, getCfgSusut } from '@/lib/barang.server';
import { storageMode } from '@/lib/storage';
import { susut } from '@/lib/susut';
import { JENIS_SERVIS, badge, cap, hariIni, rp, tgl, waktu } from '@/lib/barang';
import { setAktif, hapusPermanen } from '../actions';
import { unggahFoto, hapusFoto } from '../foto-actions';
import { catatServis, hapusServis } from '../../servis/actions';
export const dynamic = 'force-dynamic';
export default async function Detail({ params }) {
  const { id } = await params;
  const b = await getBarang(id);
  if (!b) notFound();
  const [logs, s, foto, servis, cfg] = await Promise.all([
    sql`SELECT action, keterangan, username, created_at FROM log_barang WHERE barang_id = ${b.id} ORDER BY created_at DESC LIMIT 10`,
    getSession(),
    sql`SELECT id, url FROM barang_foto WHERE barang_id = ${b.id} ORDER BY id`,
    sql`SELECT id, to_char(tanggal, 'YYYY-MM-DD') AS tanggal, jenis, keterangan, biaya::float AS biaya, vendor, to_char(berikutnya, 'YYYY-MM-DD') AS berikutnya FROM servis WHERE barang_id = ${b.id} ORDER BY tanggal DESC, id DESC`,
    getCfgSusut(),
  ]);
  const sus = susut({ harga: Number(b.harga), jumlah: b.jumlah, tgl: b.tgl }, cfg[b.kategori], hariIni());
  const totalServis = servis.reduce((a, x) => a + x.biaya, 0), jadwal = servis[0]?.berikutnya;
  const mode = storageMode();
  const rows = [['Nama', <b key="n">{b.nama_barang}</b>], ['Kategori', b.kategori], ['Tgl Pembelian', tgl(b.tgl)], ['Jumlah', `${b.jumlah} ${b.unit}`], ['Lokasi', b.lokasi || 'Belum diatur'],
    ['Vendor', b.vendor || '-'], ['Harga', rp(b.harga)], ['Total Nilai', rp(b.harga * b.jumlah)],
    ['Kondisi', <span key="k" className={`b ${badge(b.kondisi)}`}>{cap(b.kondisi)}</span>],
    ['Status', <span key="s" className={`b ${b.status === 'aktif' ? 's' : 'd'}`}>{b.status === 'aktif' ? 'Aktif' : 'Nonaktif'}</span>],
    ['Detail', b.detail || '-']];
  return (
    <>
      <PageTop title="Detail Barang" subtitle={b.kode_barang}><Link className="btn o" href={`/label?ids=${b.id}`}>Cetak Label</Link><Link className="btn o" href="/data-barang">Kembali</Link></PageTop>
      <div className="g2" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div>
          <div className="card" style={{ marginBottom: 16 }}><h2>Informasi Barang</h2><div className="kv">{rows.map(([k, v]) => [<span key={k}>{k}</span>, <div key={k + 'v'}>{v}</div>])}</div></div>
          <div className="card" style={{ marginBottom: 16 }}><h2>Nilai Buku (Penyusutan)</h2>
            <div className="hb"><div><span>Tersusutkan {sus.persen}% · {sus.bulan} dari {sus.umur * 12} bulan</span><span>{sus.penuh ? 'Habis disusutkan' : ''}</span></div><div className="tr"><i style={{ width: `${sus.persen}%` }} /></div></div>
            <div className="kv"><span>Harga perolehan</span><div>{rp(sus.perolehan)}</div><span>Umur ekonomis</span><div>{sus.umur} tahun · nilai sisa {sus.residu}%</div><span>Akumulasi penyusutan</span><div>{rp(sus.akumulasi)}</div><span>Nilai buku saat ini</span><div><b>{rp(sus.nilaiBuku)}</b></div></div>
            <p style={{ margin: '12px 0 0', fontSize: 12, color: '#5c6b5c', fontWeight: 600 }}>Metode garis lurus. Pengaturan per kategori ada di Laporan, Penyusutan.</p></div>
          <div className="card" style={{ marginBottom: 16 }}><h2>Foto Barang ({foto.length}/5)</h2>
            {foto.length > 0 && <div className="gal">{foto.map((f) => (
              <figure key={f.id}><a href={f.url} target="_blank" rel="noreferrer"><img src={f.url} alt={`Foto ${b.nama_barang}`} loading="lazy" /></a>
                <ConfirmForm action={hapusFoto.bind(null, f.id)} message="Hapus foto ini?" className="btn o">Hapus</ConfirmForm></figure>
            ))}</div>}
            {mode === 'none' ? <div className="note">Penyimpanan foto belum dikonfigurasi. Buat Blob store di Vercel (Storage) dan hubungkan ke proyek ini agar BLOB_READ_WRITE_TOKEN terisi.</div> : foto.length < 5 ? <FotoUpload action={unggahFoto.bind(null, b.id)} /> : <p style={{ color: '#5c6b5c', fontWeight: 600 }}>Batas 5 foto tercapai.</p>}
          </div>
          <div className="card" style={{ marginBottom: 16 }}><h2>Riwayat Servis ({servis.length}) · Total {rp(totalServis)}</h2>
            {jadwal && <p style={{ margin: '0 0 12px', fontWeight: 700 }}>Servis berikutnya: {tgl(jadwal)} {jadwal < hariIni() ? <span className="b d">Terlambat</span> : jadwal === hariIni() ? <span className="b w">Hari ini</span> : null}</p>}
            {servis.length > 0 && <div className="sc" style={{ marginBottom: 14 }}><table>
              <thead><tr><th>Tanggal</th><th>Jenis</th><th>Keterangan</th><th>Vendor</th><th>Biaya</th><th /></tr></thead>
              <tbody>{servis.map((x) => (
                <tr key={x.id}><td>{tgl(x.tanggal)}</td><td>{JENIS_SERVIS[x.jenis]}</td><td>{x.keterangan || '-'}</td><td>{x.vendor || '-'}</td><td>{rp(x.biaya)}</td>
                  <td><ConfirmForm action={hapusServis.bind(null, x.id)} message="Hapus catatan servis ini?" className="btn o">Hapus</ConfirmForm></td></tr>
              ))}</tbody></table></div>}
            {b.status === 'aktif' ? <ServisForm action={catatServis.bind(null, b.id)} hariIni={hariIni()} /> : <p style={{ color: '#5c6b5c', fontWeight: 600 }}>Aktifkan barang untuk mencatat servis.</p>}
          </div>
          <div className="card"><h2>Riwayat Perubahan</h2><div className="sc"><table>
            <thead><tr><th>Waktu</th><th>Aksi</th><th>Keterangan</th><th>User</th></tr></thead>
            <tbody>{logs.length ? logs.map((l, i) => <tr key={i}><td>{waktu(l.created_at)}</td><td><span className="b s">{l.action}</span></td><td>{l.keterangan}</td><td>{l.username}</td></tr>) : <tr><td colSpan={4}>Belum ada riwayat</td></tr>}</tbody>
          </table></div></div>
        </div>
        <div>
          <div className="card" style={{ marginBottom: 16 }}><h2>QR Code</h2><QrCode kode={b.kode_barang} nama={b.nama_barang} /></div>
          <div className="card"><h2>Aksi</h2><div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Link className="btn" href={`/data-barang/${b.id}/edit`}>Edit Data</Link>
            {b.status === 'aktif'
              ? <ConfirmForm action={setAktif.bind(null, b.id, false)} message="Nonaktifkan barang ini?">Nonaktifkan</ConfirmForm>
              : <ConfirmForm action={setAktif.bind(null, b.id, true)} message="Aktifkan kembali barang ini?">Aktifkan Kembali</ConfirmForm>}
            {b.status !== 'aktif' && s.role === 'super_admin' &&
              <ConfirmForm action={hapusPermanen.bind(null, b.id)} message="Hapus PERMANEN? Tindakan ini tidak dapat dibatalkan!" className="btn o">Hapus Permanen</ConfirmForm>}
          </div></div>
        </div>
      </div>
    </>
  );
}
