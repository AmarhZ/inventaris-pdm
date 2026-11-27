import PageTop from '@/components/PageTop';
import BarangForm from '@/components/BarangForm';
import { createBarang } from '../actions';
export default function Baru() {
  return (<><PageTop title="Tambah Barang Baru" subtitle="Kode barang dibuat otomatis" /><BarangForm action={createBarang} label="Simpan" /></>);
}
