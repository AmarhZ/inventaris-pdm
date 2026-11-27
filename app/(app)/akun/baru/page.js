import PageTop from '@/components/PageTop';
import AkunForm from '@/components/AkunForm';
import { getSession } from '@/lib/session';
import { createUser } from '../actions';
export default async function Baru() {
  const s = await getSession();
  return (<><PageTop title="Tambah Akun Baru" subtitle="Password disimpan dalam bentuk hash" /><AkunForm action={createUser} superAdmin={s.role === 'super_admin'} label="Simpan" /></>);
}
