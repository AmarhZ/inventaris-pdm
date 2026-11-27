import { notFound, redirect } from 'next/navigation';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import AkunForm from '@/components/AkunForm';
import { getSession } from '@/lib/session';
import { updateUser } from '../../actions';
export default async function Edit({ params }) {
  const { id } = await params;
  const s = await getSession();
  if (!/^\d+$/.test(id)) notFound();
  const [u] = await sql`SELECT id, username, email, role FROM users WHERE id = ${id}`;
  if (!u) notFound();
  if (u.role === 'super_admin' && s.role !== 'super_admin') redirect('/akun');
  return (<><PageTop title="Edit Akun" subtitle={u.username} /><AkunForm action={updateUser.bind(null, u.id)} user={u} superAdmin={s.role === 'super_admin'} label="Update" /></>);
}
