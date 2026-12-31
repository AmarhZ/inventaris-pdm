import Link from 'next/link';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import Scanner from '@/components/Scanner';
import { StatusForm, MutasiForm, RequestForm } from '@/components/ScanForms';
import PinjamForm from '@/components/PinjamForm';
import ConfirmForm from '@/components/ConfirmForm';
import { pinjamBarang, kembalikan, perpanjang } from '../peminjaman/actions';
import { getSession, isAdmin } from '@/lib/session';
import { KONDISI, RUSAK, STATUS_BADGE, badge, cap, hariIni, parseKode, rp, tgl } from '@/lib/barang';
import { updateStatus, ajukanMutasi, requestBarang } from './actions';
export const dynamic = 'force-dynamic';
export default async function ScanBarang({ searchParams }) {
  const sp = await searchParams;
  const s = await getSession();
  const kode = parseKode(sp.kode || '');
  let b = null;
  if (kode) [b] = await sql`SELECT b.*, l.nama AS lokasi, to_char(b.tanggal_pembelian,'YYYY-MM-DD') AS tgl, (SELECT f.url FROM barang_foto f WHERE f.barang_id = b.id ORDER BY f.id LIMIT 1) AS foto FROM barang b LEFT JOIN lokasi l ON l.id = b.lokasi_id WHERE b.kode_barang = ${kode} AND b.status = 'aktif'`;
  const lokasi = b ? await sql`SELECT id, nama FROM lokasi ORDER BY nama` : [];
  const admin = isAdmin(s);
  const pinjam = b ? await sql`SELECT id, peminjam, jumlah, dicatat_oleh, to_char(tenggat, 'YYYY-MM-DD') AS tenggat, ((now() AT TIME ZONE 'Asia/Jakarta')::date - tenggat) AS telat FROM peminjaman WHERE barang_id = ${b.id} AND tgl_kembali IS NULL ORDER BY tenggat, id` : [];
  const tersedia = b ? b.jumlah - pinjam.reduce((a, p) => a + p.jumlah, 0) : 0;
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
              {b.foto && <img className="thumb-lg" src={b.foto} alt={b.nama_barang} />}
              <div className="kv"><span>Kode</span><b>{b.kode_barang}</b><span>Nama</span><div>{b.nama_barang}</div><span>Kategori</span><div>{b.kategori}</div>
                <span>Tgl Pembelian</span><div>{tgl(b.tgl)}</div><span>Jumlah</span><div>{b.jumlah} {b.unit}</div><span>Lokasi</span><div>{b.lokasi || 'Belum diatur'}</div><span>Vendor</span><div>{b.vendor || '-'}</div>
                <span>Harga</span><div>{rp(b.harga)}</div><span>Kondisi</span><div><span className={`b ${badge(b.kondisi)}`}>{cap(b.kondisi)}</span></div></div>
              {admin && <p style={{ marginTop: 16 }}><Link className="btn o" href={`/data-barang/${b.id}`}>Buka Detail Lengkap</Link></p>}
              <h2 style={{ marginTop: 24 }}>Peminjaman</h2>
              <p style={{ margin: '0 0 12px', fontWeight: 700 }}>Tersedia <span className={`b ${tersedia > 0 ? 's' : 'd'}`}>{tersedia} dari {b.jumlah} {b.unit}</span></p>
              {pinjam.length > 0 && <div className="sc" style={{ marginBottom: 14 }}><table><thead><tr><th>Peminjam</th><th>Jml</th><th>Tenggat</th><th>Aksi</th></tr></thead><tbody>{pinjam.map((p) => (
                <tr key={p.id}><td>{p.peminjam}</td><td>{p.jumlah}</td><td>{tgl(p.tenggat)} {p.telat > 0 && <span className="b d">Terlambat {p.telat} hari</span>}</td>
                  <td style={{ display: 'flex', gap: 6 }}>{(admin || p.dicatat_oleh === s.username) ? <><ConfirmForm action={kembalikan.bind(null, p.id)} message="Tandai sudah dikembalikan?" className="btn">Kembalikan</ConfirmForm><ConfirmForm action={perpanjang.bind(null, p.id)} message="Perpanjang tenggat 7 hari?" className="btn o">+7</ConfirmForm></> : <small>dicatat {p.dicatat_oleh}</small>}</td></tr>
              ))}</tbody></table></div>}
              {RUSAK.includes(b.kondisi) ? <p style={{ color: '#a12626', fontWeight: 600 }}>Barang berkondisi {b.kondisi} tidak bisa dipinjamkan.</p>
                : tersedia > 0 ? <PinjamForm action={pinjamBarang.bind(null, b.id)} maks={tersedia} defNama={s.username} minTgl={hariIni()} defTgl={hariIni(7)} maksTgl={hariIni(366)} />
                : <p style={{ color: '#5c6b5c', fontWeight: 600 }}>Semua unit sedang dipinjam.</p>}
              <h2 style={{ marginTop: 24 }}>Update Status</h2>
              <StatusForm key={b.kondisi} action={updateStatus.bind(null, b.id)} options={admin ? KONDISI.filter((k) => k !== 'dipinjam') : ['aktif', 'rusak']} current={b.kondisi} />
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
