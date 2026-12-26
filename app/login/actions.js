'use server';
import { redirect } from 'next/navigation';
import { sql } from '@/lib/db';
import { DUMMY_HASH, verifyPassword } from '@/lib/auth';
import { createSession, destroySession } from '@/lib/session';
import { safeNext } from './safe-next';
export async function login(_prev, formData) {
  const username = String(formData.get('username') || '').trim();
  const password = String(formData.get('password') || '');
  if (!username || !password) return { error: 'Username dan password harus diisi' };
  const [user] = await sql`SELECT username, password_hash, role FROM users WHERE username = ${username}`;
  const ok = verifyPassword(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok) return { error: 'Username atau password salah' };
  await createSession(user);
  redirect(safeNext(formData.get('next')));
}
export async function logout() { await destroySession(); redirect('/login'); }
