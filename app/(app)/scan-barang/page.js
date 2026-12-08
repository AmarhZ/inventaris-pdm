import Link from 'next/link';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import Scanner from '@/components/Scanner';
import { StatusForm, MutasiForm, RequestForm } from '@/components/ScanForms';
import { getSession, isAdmin } from '@/lib/session';
import { KONDISI, STATUS_BADGE, badge, cap, parseKode, rp, tgl } from '@/lib/barang';
import { updateStatus, ajukanMutasi, requestBarang } from './actions';
export const dynamic = 'force-dynamic';
export default async function ScanBarang({ searchParams }) {
  const sp = await searchParams;
  const s = await getSession();
  const kode = parseKode(sp.kode || '');
  let b = null;
  if (kode) [b] = await sql`SELECT b.*, l.nama AS lokasi, to_char(b.tanggal_pembelian,'YYYY-MM-DD') AS tgl FROM barang b LEFT JOIN lokasi l ON l.id = b.lokasi_id WHERE b.kode_barang = ${kode} AND b.status = 'aktif'`;
  const lokasi = b ? await sql`SELECT id, nama FROM lokasi ORDER BY nama` : [];
  const admin = isAdmin(s);
  const mine = !admin ? await sql`SELECT nama_barang, jumlah, status, created_at FROM request_barang WHERE username = ${s.username} ORDER BY created_at DESC LIMIT 5` : [];
  return (
    <>
      <PageTop title="Scan QR Code Barang" subtitle="Pindai QR untuk melihat dan memperbarui status barang" />
      <div className="g2">
        <div>
          <div className="card" style={{ marginBottom: 16 }}><h2>Pemindai QR</h2><Scanner /></div>
          <div className="card" style={{ marginBottom: 16 }}><h2>Input Manual</h2>
            <form method="get" style={{ display: 'flex', gap: 10 }}>
              <input name="kode" defaultValue={sp.kode ? kode : ''} placeholder="Kode barang, mis. PDM-0001" style={{ flex: 1, padding: '11px 12px', border: '1.5px solid #d5dfd2', borderRadius: 10, font: 'inherit' }} />
              <button className="btn">Cari</button>
            </form>
          </div>
          {!admin && <div className="card"><h2>Request Penambahan Barang</h2><RequestForm action={requestBarang} />
            {mine.length > 0 && <div className="sc" style={{ marginTop: 18 }}><table><thead><tr><th>Barang</th><th>Jml</th><th>Status</th></tr></thead>
              <tbody>{mine.map((r, i) => <tr key={i}><td>{r.nama_barang}</td><td>{r.jumlah}</td><td><span className={`b ${STATUS_BADGE[r.status]}`}>{cap(r.status)}</span></td></tr>)}</tbody></table></div>}
          </div>}
        </div>
        <div>
          {b ? (
            <div className="card">
              <h2>Informasi Barang</h2>
              <div className="kv"><span>Kode</span><b>{b.kode_barang}</b><span>Nama</span><div>{b.nama_barang}</div><span>Kategori</span><div>{b.kategori}</div>
                <span>Tgl Pembelian</span><div>{tgl(b.tgl)}</div><span>Jumlah</span><div>{b.jumlah} {b.unit}</div><span>Lokasi</span><div>{b.lokasi || 'Belum diatur'}</div><span>Vendor</span><div>{b.vendor || '-'}</div>
                <span>Harga</span><div>{rp(b.harga)}</div><span>Kondisi</span><div><span className={`b ${badge(b.kondisi)}`}>{cap(b.kondisi)}</span></div></div>
              {admin && <p style={{ marginTop: 16 }}><Link className="btn o" href={`/data-barang/${b.id}`}>Buka Detail Lengkap</Link></p>}
              <h2 style={{ marginTop: 24 }}>Update Status</h2>
              <StatusForm key={b.kondisi} action={updateStatus.bind(null, b.id)} options={admin ? KONDISI : ['dipinjam', 'aktif', 'rusak']} current={b.kondisi} />
              <h2 style={{ marginTop: 24 }}>Ajukan Mutasi / Pemindahan</h2>
              <MutasiForm action={ajukanMutasi.bind(null, b.id)} dari={b.lokasi || 'Belum diatur'} opsi={lokasi.filter((x) => x.id !== b.lokasi_id)} />
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', color: '#5c6b5c' }}>
              <h2>{kode ? 'Barang tidak ditemukan' : 'Belum ada barang dipindai'}</h2>
              <p>{kode ? `Tidak ada barang aktif dengan kode "${kode}". QR mungkin tidak valid atau barang sudah dinonaktifkan.` : 'Mulai scan atau masukkan kode barang. Informasi dan form update status akan muncul di sini.'}</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
