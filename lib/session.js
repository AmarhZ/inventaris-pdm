import { cache } from 'react';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { sql } from '@/lib/db';
const HOURS = () => Number(process.env.SESSION_HOURS) || 8;
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET);
export async function createSession(user) {
  const token = await new SignJWT({ username: user.username, role: user.role })
    .setProtectedHeader({ alg: 'HS256' }).setExpirationTime(`${HOURS()}h`).sign(key());
  (await cookies()).set('session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: HOURS() * 3600 });
}
const lookup = cache(async (username) => {
  const [u] = await sql`SELECT id, username, email, role FROM users WHERE username = ${username}`;
  return u || null;
});
// Role selalu diambil dari database, jadi perubahan role / penghapusan akun berlaku seketika.
export async function getSession() {
  const t = (await cookies()).get('session')?.value;
  if (!t) return null;
  try { const { payload } = await jwtVerify(t, key()); return await lookup(payload.username); } catch { return null; }
}
export async function destroySession() { (await cookies()).delete('session'); }
export const isAdmin = (s) => s?.role === 'admin' || s?.role === 'super_admin';
export async function requireAdmin() {
  const s = await getSession();
  if (!isAdmin(s)) throw new Error('Akses ditolak');
  return s;
}
