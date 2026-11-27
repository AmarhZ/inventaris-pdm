import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';
// Hash otomatis oleh aplikasi saat akun dibuat / password diganti. Format "salt:hash" (hex).
export function hashPassword(pw) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(pw, salt, 64).toString('hex')}`;
}
export const DUMMY_HASH = '00'.repeat(16) + ':' + '00'.repeat(64);
export function verifyPassword(pw, stored = '') {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, 'hex');
  if (!a.length) return false;
  const b = scryptSync(pw, salt, a.length);
  return timingSafeEqual(a, b);
}
