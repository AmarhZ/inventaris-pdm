import { redirect } from 'next/navigation';
import { getSession, isAdmin } from '@/lib/session';
import { countPending, countTerlambat } from '@/lib/barang.server';
import Sidebar from '@/components/Sidebar';
export default async function AppLayout({ children }) {
  const s = await getSession();
  if (!s) redirect('/api/logout');
  const admin = isAdmin(s);
  return (
    <div className="app">
      <Sidebar admin={admin} pending={admin ? await countPending() : 0} terlambat={await countTerlambat(s, admin)} />
      <div className="main">{children}</div>
    </div>
  );
}
