import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import ConfirmForm from '@/components/ConfirmForm';
import { CameraScan, ManualScan } from '@/components/OpnameForms';
import { getSession, isAdmin } from '@/lib/session';
import { OPNAME_BADGE, OPNAME_LABEL, waktu } from '@/lib/barang';
import { catatManual, selesaiOpname, hapusOpname } from '../actions';
export const dynamic = 'force-dynamic';
const LIM = 300;
function Tabel({ judul, rows, kolom }) {
  if (!rows.length) return null;
  return (
    <div className="card" style={{ marginBottom: 16 }}><h2>{judul} ({rows.length})</h2><div className="sc"><table>
      <thead><tr><th>Kode</th><th>Nama Barang</th><th>Lokasi tercatat</th>{kolom && <th>Dipindai</th>}</tr></thead>
      <tbody>{rows.slice(0, LIM).map((r) => <tr key={r.kode_barang}><td><b>{r.kode_barang}</b></td><td>{r.nama_barang}</td><td>{r.lokasi || '-'}</td>{kolom && <td>{r.dipindai_oleh} · {waktu(r.dipindai_at)}</td>}</tr>)}</tbody>
    </table></div></div>
  );
}
export default async function OpnameDetail({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const [o] = await sql`SELECT o.id, o.nama, o.status, o.dibuat_oleh, o.created_at, o.selesai_at, l.nama AS lokasi FROM opname o LEFT JOIN lokasi l ON l.id = o.lokasi_id WHERE o.id = ${id}`;
  if (!o) notFound();
  const [items, s] = await Promise.all([
    sql`SELECT i.status, i.dipindai_oleh, i.dipindai_at, b.kode_barang, b.nama_barang, l.nama AS lokasi FROM opname_item i JOIN barang b ON b.id = i.barang_id LEFT JOIN lokasi l ON l.id = b.lokasi_id WHERE i.opname_id = ${id} ORDER BY b.kode_barang`,
    getSession(),
  ]);
  const admin = isAdmin(s), jalan = o.status === 'berjalan';
  const g = (st) => items.filter((i) => i.status === st);
  const ok = g('ditemukan'), belum = g('belum'), salah = g('salah_lokasi'), hilang = g('hilang');
  const total = items.length - salah.length, pct = total ? Math.round((ok.length / total) * 100) : 0;
  return (
    <>
      <PageTop title="Stok Opname" subtitle={`${o.nama} · ${o.lokasi || 'Semua lokasi'}`}>
        <Link className="btn o" href="/opname">Kembali</Link>
        <a className="btn o" href={`/opname/${o.id}/export`}>Ekspor CSV</a>
        {admin && jalan && <ConfirmForm action={selesaiOpname.bind(null, o.id)} message="Selesaikan opname? Barang yang belum ditemukan akan ditandai hilang." className="btn">Selesaikan</ConfirmForm>}
        {admin && <ConfirmForm action={hapusOpname.bind(null, o.id)} message="Hapus sesi opname ini beserta hasilnya?" className="btn o">Hapus</ConfirmForm>}
      </PageTop>
      <div className="card" style={{ marginBottom: 16 }}>
        <h2>Progres <span className={`b ${jalan ? 'w' : 's'}`} style={{ marginLeft: 8 }}>{jalan ? 'Berjalan' : 'Selesai'}</span></h2>
        <div className="hb"><div><span>{ok.length} dari {total} barang ditemukan</span><span>{pct}%</span></div><div className="tr"><i style={{ width: `${pct}%` }} /></div></div>
        <div className="opstat"><span><b>{ok.length}</b> ditemukan</span><span><b>{jalan ? belum.length : hilang.length}</b> {jalan ? 'belum' : 'hilang'}</span><span><b>{salah.length}</b> salah lokasi</span></div>
      </div>
      {jalan && <div className="g2" style={{ marginBottom: 16 }}>
        <div className="card"><h2>Scan dengan Kamera</h2><CameraScan opnameId={o.id} /></div>
        <div className="card"><h2>Input Manual</h2><ManualScan action={catatManual.bind(null, o.id)} />
          <p style={{ marginTop: 14, color: '#4a5e47', fontSize: 13, fontWeight: 600 }}>Scan setiap barang yang ada di tempat. Barang dari lokasi lain tetap dicatat sebagai salah lokasi.</p></div>
      </div>}
      {jalan ? <Tabel judul="Belum Ditemukan" rows={belum} /> : <Tabel judul="Hilang / Tidak Ditemukan" rows={hilang} />}
      <Tabel judul="Salah Lokasi" rows={salah} kolom />
      <Tabel judul="Ditemukan" rows={ok} kolom />
    </>
  );
}
