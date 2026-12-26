import Link from 'next/link';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import EmptyState from '@/components/EmptyState';
import { MulaiForm } from '@/components/OpnameForms';
import { getSession, isAdmin } from '@/lib/session';
import { getLokasi } from '@/lib/barang.server';
import { waktu } from '@/lib/barang';
import { mulaiOpname } from './actions';
export const dynamic = 'force-dynamic';
export default async function Opname() {
  const admin = isAdmin(await getSession());
  const [rows, lokasi] = await Promise.all([
    sql`SELECT o.id, o.nama, o.status, o.dibuat_oleh, o.created_at, l.nama AS lokasi,
      COUNT(i.id) FILTER (WHERE i.status <> 'salah_lokasi')::int AS total, COUNT(*) FILTER (WHERE i.status = 'ditemukan')::int AS ok,
      COUNT(*) FILTER (WHERE i.status = 'hilang')::int AS hilang, COUNT(*) FILTER (WHERE i.status = 'salah_lokasi')::int AS salah
      FROM opname o LEFT JOIN lokasi l ON l.id = o.lokasi_id LEFT JOIN opname_item i ON i.opname_id = o.id
      GROUP BY o.id, l.nama ORDER BY (o.status = 'berjalan') DESC, o.created_at DESC LIMIT 50`,
    admin ? getLokasi() : [],
  ]);
  return (
    <>
      <PageTop title="Stok Opname" subtitle="Pengecekan fisik barang dengan scan QR" />
      <div className="g2" style={{ gridTemplateColumns: admin ? '2fr 1fr' : '1fr' }}>
        <div className="card"><h2>Sesi Opname</h2>
          {rows.length ? rows.map((o) => {
            const pct = o.total ? Math.round((o.ok / o.total) * 100) : 0;
            return (
              <Link className="li" key={o.id} href={`/opname/${o.id}`} style={{ alignItems: 'flex-start' }}>
                <span style={{ flex: 1 }}>
                  <b>{o.nama}</b><small>{o.lokasi || 'Semua lokasi'} · {waktu(o.created_at)} · {o.dibuat_oleh}</small>
                  <div className="hb" style={{ margin: '8px 0 0' }}><div className="tr"><i style={{ width: `${pct}%` }} /></div></div>
                  <small>{o.ok} dari {o.total} ditemukan{o.status === 'selesai' ? `, ${o.hilang} hilang` : ''}{o.salah ? `, ${o.salah} salah lokasi` : ''}</small>
                </span>
                <span className={`b ${o.status === 'berjalan' ? 'w' : 's'}`}>{o.status === 'berjalan' ? 'Berjalan' : 'Selesai'}</span>
              </Link>
            );
          }) : <EmptyState title="Belum ada sesi opname" text={admin ? 'Mulai sesi baru di panel sebelah kanan.' : 'Admin akan membuat sesi opname.'} />}
        </div>
        {admin && <div className="card"><h2>Mulai Opname Baru</h2><MulaiForm action={mulaiOpname} lokasi={lokasi} />
          <p style={{ marginTop: 16, color: '#4a5e47', fontSize: 13, fontWeight: 600 }}>Daftar barang yang harus ditemukan diambil saat sesi dimulai (barang aktif di lokasi yang dipilih).</p></div>}
      </div>
    </>
  );
}
