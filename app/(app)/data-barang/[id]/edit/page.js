import { notFound } from 'next/navigation';
import PageTop from '@/components/PageTop';
import BarangForm from '@/components/BarangForm';
import { getBarang, getLokasi } from '@/lib/barang.server';
import { updateBarang } from '../../actions';
export default async function Edit({ params }) {
  const { id } = await params;
  const b = await getBarang(id);
  if (!b) notFound();
  return (<><PageTop title="Edit Data Barang" subtitle={b.kode_barang} /><BarangForm action={updateBarang.bind(null, b.id)} barang={b} label="Update" lokasi={await getLokasi()} /></>);
}
