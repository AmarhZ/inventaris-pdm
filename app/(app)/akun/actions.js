'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { hashPassword, verifyPassword } from '@/lib/auth';
import { getSession, requireAdmin } from '@/lib/session';
const ROLES = ['super_admin', 'admin', 'user'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const canManage = (s, targetRole) => s.role === 'super_admin' || targetRole !== 'super_admin';
async function otherSupers(id) { const [r] = await sql`SELECT COUNT(*)::int AS n FROM users WHERE role='super_admin' AND id <> ${id}`; return r.n; }

export async function createUser(_prev, fd) {
  const s = await requireAdmin();
  const v = { username: String(fd.get('username') || '').trim(), email: String(fd.get('email') || '').trim(), role: String(fd.get('role') || '') };
  const pw = String(fd.get('password') || ''), pw2 = String(fd.get('confirm') || '');
  let error = null;
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(v.username)) error = 'Username 3-30 karakter: huruf, angka, atau underscore';
  else if (!EMAIL.test(v.email)) error = 'Email tidak valid';
  else if (!ROLES.includes(v.role) || !canManage(s, v.role)) error = 'Role tidak valid';
  else if (pw.length < 6) error = 'Password minimal 6 karakter';
  else if (pw !== pw2) error = 'Konfirmasi password tidak cocok';
  if (error) return { error, values: v };
  const [dup] = await sql`SELECT 1 AS x FROM users WHERE lower(username) = lower(${v.username}) OR lower(email) = lower(${v.email})`;
  if (dup) return { error: 'Username atau email sudah digunakan', values: v };
  await sql`INSERT INTO users (username, email, password_hash, role) VALUES (${v.username}, ${v.email}, ${hashPassword(pw)}, ${v.role})`;
  revalidatePath('/akun');
  redirect('/akun');
}

export async function updateUser(id, _prev, fd) {
  const s = await requireAdmin();
  const [t] = await sql`SELECT id, role FROM users WHERE id = ${id}`;
  if (!t) return { error: 'Akun tidak ditemukan' };
  const v = { email: String(fd.get('email') || '').trim(), role: String(fd.get('role') || '') };
  const pw = String(fd.get('password') || ''), pw2 = String(fd.get('confirm') || '');
  let error = null;
  if (!canManage(s, t.role)) error = 'Hanya Super Admin yang bisa mengubah akun Super Admin';
  else if (!EMAIL.test(v.email)) error = 'Email tidak valid';
  else if (!ROLES.includes(v.role) || !canManage(s, v.role)) error = 'Role tidak valid';
  else if (t.role === 'super_admin' && v.role !== 'super_admin' && !(await otherSupers(id))) error = 'Harus tersisa minimal satu Super Admin';
  else if (pw && pw.length < 6) error = 'Password minimal 6 karakter';
  else if (pw !== pw2) error = 'Konfirmasi password tidak cocok';
  if (error) return { error, values: v };
  const [dup] = await sql`SELECT 1 AS x FROM users WHERE lower(email) = lower(${v.email}) AND id <> ${id}`;
  if (dup) return { error: 'Email sudah digunakan', values: v };
  if (pw) await sql`UPDATE users SET email=${v.email}, role=${v.role}, password_hash=${hashPassword(pw)}, updated_at=now() WHERE id=${id}`;
  else await sql`UPDATE users SET email=${v.email}, role=${v.role}, updated_at=now() WHERE id=${id}`;
  revalidatePath('/akun');
  redirect('/akun');
}

export async function deleteUser(id) {
  const s = await requireAdmin();
  const [t] = await sql`SELECT id, role FROM users WHERE id = ${id}`;
  if (!t || t.id === s.id || !canManage(s, t.role)) return;
  if (t.role === 'super_admin' && !(await otherSupers(id))) return;
  await sql`DELETE FROM users WHERE id = ${id}`;
  revalidatePath('/akun');
}

export async function ubahProfil(_prev, fd) {
  const s = await getSession();
  if (!s) return { error: 'Sesi berakhir, silakan login ulang' };
  const email = String(fd.get('email') || '').trim();
  const lama = String(fd.get('lama') || ''), baru = String(fd.get('baru') || ''), baru2 = String(fd.get('baru2') || '');
  if (!EMAIL.test(email)) return { error: 'Email tidak valid' };
  const [dup] = await sql`SELECT 1 AS x FROM users WHERE lower(email) = lower(${email}) AND id <> ${s.id}`;
  if (dup) return { error: 'Email sudah digunakan' };
  if (baru) {
    if (baru.length < 6) return { error: 'Password baru minimal 6 karakter' };
    if (baru !== baru2) return { error: 'Konfirmasi password baru tidak cocok' };
    const [u] = await sql`SELECT password_hash FROM users WHERE id = ${s.id}`;
    if (!verifyPassword(lama, u.password_hash)) return { error: 'Password lama salah' };
    await sql`UPDATE users SET email=${email}, password_hash=${hashPassword(baru)}, updated_at=now() WHERE id=${s.id}`;
  } else await sql`UPDATE users SET email=${email}, updated_at=now() WHERE id=${s.id}`;
  revalidatePath('/profil');
  return { ok: 'Profil berhasil diperbarui' };
}
