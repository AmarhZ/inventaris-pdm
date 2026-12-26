import Link from 'next/link';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import Icon from '@/components/Icon';
import { rp } from '@/lib/barang';
export const dynamic = 'force-dynamic';
export default async function KirIndex() {
  const [lokasi, [bl]] = await Promise.all([
    sql`SELECT l.id, l.nama, l.penanggung_jawab, COUNT(b.id)::int AS jenis, COALESCE(SUM(b.jumlah), 0)::int AS unit, COALESCE(SUM(b.harga * b.jumlah), 0)::float AS nilai
      FROM lokasi l LEFT JOIN barang b ON b.lokasi_id = l.id AND b.status = 'aktif' GROUP BY l.id ORDER BY l.nama`,
    sql`SELECT COUNT(*)::int AS jenis, COALESCE(SUM(jumlah), 0)::int AS unit, COALESCE(SUM(harga * jumlah), 0)::float AS nilai FROM barang WHERE status = 'aktif' AND lokasi_id IS NULL`,
  ]);
  const all = [...lokasi, ...(bl.jenis ? [{ id: 0, nama: 'Belum diatur', penanggung_jawab: null, ...bl }] : [])];
  return (
    <>
      <PageTop title="KIR Ruangan" subtitle="Kartu Inventaris Ruangan: daftar barang di setiap lokasi" />
      <div className="kgrid">
        {all.map((l) => (
          <Link key={l.id} href={`/kir/${l.id}`} className="kcard">
            <span className="ci"><Icon name="book" size={20} /></span>
            <b>{l.nama}</b><small>PJ: {l.penanggung_jawab || 'belum diisi'}</small>
            <span className="kst"><span><b>{l.jenis}</b> jenis</span><span><b>{l.unit}</b> unit</span></span>
            <em>{rp(l.nilai)}</em>
          </Link>
        ))}
      </div>
    </>
  );
}
