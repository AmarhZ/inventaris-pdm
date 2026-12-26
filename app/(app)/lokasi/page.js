import Link from 'next/link';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import ConfirmForm from '@/components/ConfirmForm';
import LokasiForm from '@/components/LokasiForm';
import { tambahLokasi, hapusLokasi } from './actions';
export const dynamic = 'force-dynamic';
export default async function Lokasi() {
  const rows = await sql`SELECT l.id, l.nama, l.penanggung_jawab, COUNT(b.id)::int AS n,
    (SELECT COUNT(*)::int FROM mutasi m WHERE m.ke_lokasi_id = l.id AND m.status = 'pending') AS pend
    FROM lokasi l LEFT JOIN barang b ON b.lokasi_id = l.id GROUP BY l.id ORDER BY l.nama`;
  return (
    <>
      <PageTop title="Kelola Lokasi" subtitle="Daftar lokasi penyimpanan barang" />
      <div className="g2" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="card"><h2>Daftar Lokasi</h2><div className="sc"><table>
          <thead><tr><th>Nama Lokasi</th><th>Penanggung Jawab</th><th>Jumlah Barang</th><th>Aksi</th></tr></thead>
          <tbody>{rows.map((l) => (
            <tr key={l.id}><td><b>{l.nama}</b></td><td>{l.penanggung_jawab || '-'}</td><td>{l.n}</td>
              <td style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <Link className="btn o" style={{ padding: '6px 12px' }} href={`/lokasi/${l.id}/edit`}>Edit</Link>
                {l.n + l.pend === 0 ? <ConfirmForm action={hapusLokasi.bind(null, l.id)} message={`Hapus lokasi ${l.nama}?`}>Hapus</ConfirmForm> : <span style={{ color: '#6b7d68', fontSize: 12, fontWeight: 600 }}>dipakai</span>}
              </td></tr>
          ))}</tbody>
        </table></div></div>
        <div className="card"><h2>Tambah Lokasi</h2><LokasiForm action={tambahLokasi} label="Simpan" />
          <p style={{ marginTop: 18, color: '#4a5e47', fontSize: 13, fontWeight: 600 }}>Lokasi yang masih dipakai barang tidak bisa dihapus.</p></div>
      </div>
    </>
  );
}
