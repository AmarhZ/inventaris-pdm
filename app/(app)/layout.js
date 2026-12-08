import { redirect } from 'next/navigation';
import { getSession, isAdmin } from '@/lib/session';
import { countPending } from '@/lib/barang.server';
import Sidebar from '@/components/Sidebar';
export default async function AppLayout({ children }) {
  const s = await getSession();
  if (!s) redirect('/api/logout');
  const admin = isAdmin(s);
  return (
    <div className="app">
      <Sidebar admin={admin} pending={admin ? await countPending() : 0} />
      <div className="main">{children}</div>
    </div>
  );
}
