import { notFound } from 'next/navigation';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import LokasiForm from '@/components/LokasiForm';
import { ubahLokasi } from '../../actions';
export default async function Edit({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const [l] = await sql`SELECT id, nama, penanggung_jawab FROM lokasi WHERE id = ${id}`;
  if (!l) notFound();
  return (<><PageTop title="Edit Lokasi" subtitle={l.nama} /><div className="card" style={{ maxWidth: 520 }}><LokasiForm action={ubahLokasi.bind(null, l.id)} lokasi={l} label="Update" /></div></>);
}
