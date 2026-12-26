import Link from 'next/link';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import LabelPrinter from '@/components/LabelPrinter';
import { KATEGORI } from '@/lib/barang';
import { getLokasi } from '@/lib/barang.server';
export const dynamic = 'force-dynamic';
export default async function Label({ searchParams }) {
  const sp = await searchParams;
  const ids = String(sp.ids || '').split(',').map((x) => parseInt(x, 10)).filter((x) => x > 0).slice(0, 300);
  const q = String(sp.q || '').trim(), kat = KATEGORI.includes(sp.kategori) ? sp.kategori : '', lok = parseInt(sp.lokasi, 10) > 0 ? parseInt(sp.lokasi, 10) : 0;
  const like = `%${q}%`, idStr = ids.join(',');
  const [items, lokasi] = await Promise.all([
    ids.length
      ? sql`SELECT b.id, b.kode_barang AS kode, b.nama_barang AS nama, b.kategori, l.nama AS lokasi FROM barang b LEFT JOIN lokasi l ON l.id = b.lokasi_id WHERE b.status = 'aktif' AND b.id = ANY(string_to_array(${idStr}, ',')::int[]) ORDER BY b.kode_barang`
      : sql`SELECT b.id, b.kode_barang AS kode, b.nama_barang AS nama, b.kategori, l.nama AS lokasi FROM barang b LEFT JOIN lokasi l ON l.id = b.lokasi_id
          WHERE b.status = 'aktif' AND (${q} = '' OR b.nama_barang ILIKE ${like} OR b.kode_barang ILIKE ${like}) AND (${kat} = '' OR b.kategori = ${kat}) AND (${lok} = 0 OR b.lokasi_id = ${lok}) ORDER BY b.kode_barang LIMIT 500`,
    getLokasi(),
  ]);
  const initial = ids.length || sp.pilih === 'semua' ? items.map((i) => i.id) : [];
  return (
    <div className="noheader">
      <PageTop title="Cetak Label QR" subtitle="Pilih barang, lalu cetak stiker QR sekaligus" />
      {!ids.length && <div className="card noprint" style={{ marginBottom: 16 }}>
        <form method="get" className="fl" style={{ gridTemplateColumns: '2fr 1fr 1fr auto', marginBottom: 0 }}>
          <input name="q" defaultValue={q} placeholder="Cari nama atau kode barang" />
          <select name="kategori" defaultValue={kat}><option value="">Semua Kategori</option>{KATEGORI.map((k) => <option key={k}>{k}</option>)}</select>
          <select name="lokasi" defaultValue={lok || ''}><option value="">Semua Lokasi</option>{lokasi.map((l) => <option key={l.id} value={l.id}>{l.nama}</option>)}</select>
          <button className="btn o">Terapkan</button>
        </form>
      </div>}
      {ids.length > 0 && <p className="noprint" style={{ margin: '0 0 12px' }}><Link className="btn o" href="/label">Pilih dari semua barang</Link></p>}
      <LabelPrinter key={`${idStr}|${q}|${kat}|${lok}|${sp.pilih || ''}`} items={items} initial={initial} />
    </div>
  );
}
