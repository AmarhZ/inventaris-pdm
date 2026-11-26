import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
const HOURS = () => Number(process.env.SESSION_HOURS) || 8;
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET);
export async function createSession(user) {
  const token = await new SignJWT({ id: user.id, username: user.username, role: user.role, email: user.email })
    .setProtectedHeader({ alg: 'HS256' }).setExpirationTime(`${HOURS()}h`).sign(key());
  (await cookies()).set('session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: HOURS() * 3600 });
}
export async function getSession() {
  const t = (await cookies()).get('session')?.value;
  if (!t) return null;
  try { return (await jwtVerify(t, key())).payload; } catch { return null; }
}
export async function destroySession() { (await cookies()).delete('session'); }
export const isAdmin = (s) => s?.role === 'admin' || s?.role === 'super_admin';
