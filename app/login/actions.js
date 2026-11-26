'use server';
import { redirect } from 'next/navigation';
import { getEnvUsers, verifyPassword } from '@/lib/auth';
import { createSession, destroySession } from '@/lib/session';
export async function login(_prev, formData) {
  const username = String(formData.get('username') || '').trim();
  const password = String(formData.get('password') || '');
  if (!username || !password) return { error: 'Username dan password harus diisi' };
  const user = getEnvUsers().find((u) => u.username === username);
  // verifyPassword tetap dijalankan walau user tidak ada, agar waktu respons seragam
  const ok = verifyPassword(password, user?.password_hash ?? 'x:y');
  if (!user || !ok) return { error: 'Username atau password salah' };
  await createSession({ id: user.username, username: user.username, role: user.role || 'user', email: user.email });
  redirect('/dashboard');
}
export async function logout() { await destroySession(); redirect('/login'); }
