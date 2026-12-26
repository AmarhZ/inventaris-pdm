import LoginForm from './LoginForm';
import { safeNext } from './safe-next';
export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  return <LoginForm next={safeNext(sp.next) === '/dashboard' ? '' : safeNext(sp.next)} />;
}
