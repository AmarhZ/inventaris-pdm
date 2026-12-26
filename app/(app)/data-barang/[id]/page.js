import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import QrCode from '@/components/QrCode';
import ConfirmForm from '@/components/ConfirmForm';
import { getSession } from '@/lib/session';
import { badge, cap, rp, tgl, waktu } from '@/lib/barang';
import { getBarang } from '@/lib/barang.server';
import { setAktif, hapusPermanen } from '../actions';
export const dynamic = 'force-dynamic';
export default async function Detail({ params }) {
  const { id } = await params;
  const b = await getBarang(id);
  if (!b) notFound();
  const [logs, s] = await Promise.all([
    sql`SELECT action, keterangan, username, created_at FROM log_barang WHERE barang_id = ${b.id} ORDER BY created_at DESC LIMIT 10`,
    getSession(),
  ]);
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
