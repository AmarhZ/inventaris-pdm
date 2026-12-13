import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import EmptyState from '@/components/EmptyState';
import ConfirmForm from '@/components/ConfirmForm';
import { STATUS_BADGE, cap, waktu } from '@/lib/barang';
import { setMutasi, setRequest } from './actions';
export const dynamic = 'force-dynamic';
const Btns = ({ id, action }) => (
  <div style={{ display: 'flex', gap: 6 }}>
    <ConfirmForm action={action.bind(null, id, 'disetujui')} message="Setujui pengajuan ini?" className="btn">Setujui</ConfirmForm>
    <ConfirmForm action={action.bind(null, id, 'ditolak')} message="Tolak pengajuan ini?" className="btn o">Tolak</ConfirmForm>
  </div>
);
const St = ({ v }) => <span className={`b ${STATUS_BADGE[v]}`}>{cap(v)}</span>;
export default async function Persetujuan() {
  const [mutasi, request] = await Promise.all([
    sql`SELECT m.id, m.dari_lokasi, m.ke_lokasi, m.alasan, m.status, m.username, m.created_at, b.nama_barang, b.kode_barang FROM mutasi m JOIN barang b ON b.id = m.barang_id
        ORDER BY (m.status='pending') DESC, m.created_at DESC LIMIT 50`,
    sql`SELECT * FROM request_barang ORDER BY (status='pending') DESC, created_at DESC LIMIT 50`,
  ]);
  return (
    <>
      <PageTop title="Persetujuan" subtitle="Pengajuan mutasi dan request barang dari pengguna" />
      <div className="note">Menyetujui mutasi akan langsung memindahkan lokasi barang ke lokasi tujuan.</div>
      <div className="card" style={{ marginBottom: 16 }}><h2>Pengajuan Mutasi ({mutasi.filter((m) => m.status === 'pending').length} menunggu)</h2><div className="sc"><table>
        <thead><tr><th>Tanggal</th><th>Barang</th><th>Dari → Ke</th><th>Alasan</th><th>Pengaju</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>{mutasi.length ? mutasi.map((m) => (
          <tr key={m.id}><td>{waktu(m.created_at)}</td><td><b>{m.kode_barang}</b><br />{m.nama_barang}</td><td>{m.dari_lokasi} → {m.ke_lokasi}</td><td>{m.alasan}</td><td>{m.username}</td><td><St v={m.status} /></td>
            <td>{m.status === 'pending' ? <Btns id={m.id} action={setMutasi} /> : '-'}</td></tr>
        )) : <tr><td colSpan={7}><EmptyState title="Belum ada pengajuan mutasi" text="Pengajuan dari pengguna akan muncul di sini." /></td></tr>}</tbody>
      </table></div></div>
      <div className="card"><h2>Request Barang ({request.filter((r) => r.status === 'pending').length} menunggu)</h2><div className="sc"><table>
        <thead><tr><th>Tanggal</th><th>Barang</th><th>Kategori</th><th>Jumlah</th><th>Alasan</th><th>Pengaju</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>{request.length ? request.map((r) => (
          <tr key={r.id}><td>{waktu(r.created_at)}</td><td>{r.nama_barang}</td><td>{r.kategori}</td><td>{r.jumlah}</td><td>{r.alasan}</td><td>{r.username}</td><td><St v={r.status} /></td>
            <td>{r.status === 'pending' ? <Btns id={r.id} action={setRequest} /> : '-'}</td></tr>
        )) : <tr><td colSpan={8}><EmptyState title="Belum ada request barang" text="Pengajuan dari pengguna akan muncul di sini." /></td></tr>}</tbody>
      </table></div></div>
    </>
  );
}
