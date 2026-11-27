import Link from 'next/link';
import { sql } from '@/lib/db';
import PageTop from '@/components/PageTop';
import ConfirmForm from '@/components/ConfirmForm';
import { getSession } from '@/lib/session';
import { deleteUser } from './actions';
export const dynamic = 'force-dynamic';
const RB = { super_admin: 'd', admin: 'w', user: 's' };
export default async function Akun() {
  const s = await getSession();
  const users = await sql`SELECT id, username, email, role, created_at FROM users ORDER BY CASE role WHEN 'super_admin' THEN 1 WHEN 'admin' THEN 2 ELSE 3 END, username`;
  const can = (u) => s.role === 'super_admin' || u.role !== 'super_admin';
  return (
    <>
      <PageTop title="Kelola Akun" subtitle="Atur pengguna sistem"><Link className="btn" href="/akun/baru">+ Tambah Akun</Link></PageTop>
      <div className="card"><div className="sc"><table>
        <thead><tr><th>Username</th><th>Email</th><th>Role</th><th>Bergabung</th><th>Aksi</th></tr></thead>
        <tbody>{users.map((u) => (
          <tr key={u.id}>
            <td><b>{u.username}</b>{u.id === s.id && <> <span className="b s">SAYA</span></>}</td><td>{u.email}</td>
            <td><span className={`b ${RB[u.role]}`}>{u.role.replace('_', ' ').toUpperCase()}</span></td>
            <td>{new Date(u.created_at).toLocaleDateString('id-ID')}</td>
            <td style={{ display: 'flex', gap: 6 }}>
              {can(u) && <Link className="btn o" style={{ padding: '6px 12px' }} href={`/akun/${u.id}/edit`}>Edit</Link>}
              {can(u) && u.id !== s.id && <ConfirmForm action={deleteUser.bind(null, u.id)} message={`Hapus akun ${u.username}?`}>Hapus</ConfirmForm>}
            </td>
          </tr>
        ))}</tbody>
      </table></div></div>
    </>
  );
}
