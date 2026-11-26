import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';
// Format hash: "salt:hash" (hex). Tanpa karakter "$", jadi aman ditaruh di .env / Vercel.
export function hashPassword(pw) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(pw, salt, 64).toString('hex')}`;
}
export function verifyPassword(pw, stored = '') {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, 'hex');
  const b = scryptSync(pw, salt, a.length);
  return a.length === b.length && timingSafeEqual(a, b);
}
// AUTH_USERS = JSON array: [{"username","password_hash","role","email"}]
export function getEnvUsers() {
  try { return JSON.parse(process.env.AUTH_USERS || '[]'); } catch { return []; }
}
