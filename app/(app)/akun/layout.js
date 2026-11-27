import { redirect } from 'next/navigation';
import { getSession, isAdmin } from '@/lib/session';
export default async function AdminGuard({ children }) {
  if (!isAdmin(await getSession())) redirect('/dashboard');
  return children;
}
