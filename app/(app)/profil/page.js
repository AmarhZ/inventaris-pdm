import PageTop from '@/components/PageTop';
import ProfilForm from '@/components/ProfilForm';
import { getSession } from '@/lib/session';
import { ubahProfil } from '../akun/actions';
export default async function Profil() {
  const s = await getSession();
  return (<><PageTop title="Profil Saya" subtitle={`Role: ${s.role.replace('_', ' ')}`} /><ProfilForm action={ubahProfil} user={s} /></>);
}
