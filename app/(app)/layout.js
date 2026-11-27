import { redirect } from 'next/navigation';
import { getSession, isAdmin } from '@/lib/session';
import Sidebar from '@/components/Sidebar';
export default async function AppLayout({ children }) {
  const s = await getSession();
  if (!s) redirect('/api/logout');
  return (
    <div className="app">
      <Sidebar admin={isAdmin(s)} />
      <div className="main">{children}</div>
    </div>
  );
}
