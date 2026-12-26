// Hanya izinkan jalur internal (cegah open redirect seperti //evil.com atau https://evil.com)
export function safeNext(n) {
  const s = String(n || '');
  return /^\/(?!\/)[A-Za-z0-9\/_\-.?=&%]*$/.test(s) && !s.startsWith('/login') && !s.startsWith('/api') ? s : '/dashboard';
}
