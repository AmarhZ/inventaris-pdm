import PageTop from '@/components/PageTop';
import BarangForm from '@/components/BarangForm';
import { getLokasi } from '@/lib/barang.server';
import { createBarang } from '../actions';
export default async function Baru() {
  return (<><PageTop title="Tambah Barang Baru" subtitle="Kode barang dibuat otomatis" /><BarangForm action={createBarang} label="Simpan" lokasi={await getLokasi()} /></>);
}
