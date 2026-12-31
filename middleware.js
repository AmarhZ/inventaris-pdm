import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
const ADMIN_ONLY = ['/data-barang', '/laporan', '/akun', '/persetujuan', '/lokasi', '/label', '/servis'];
export async function middleware(req) {
  const { pathname } = req.nextUrl;
  let s = null;
  const t = req.cookies.get('session')?.value;
  if (t) { try { s = (await jwtVerify(t, new TextEncoder().encode(process.env.AUTH_SECRET))).payload; } catch {} }
  if (pathname === '/login') return s ? NextResponse.redirect(new URL('/dashboard', req.url)) : NextResponse.next();
  if (!s) { const to = new URL('/login', req.url); if (req.method === 'GET') to.searchParams.set('next', pathname + req.nextUrl.search); return NextResponse.redirect(to); }
  if (ADMIN_ONLY.some((p) => pathname.startsWith(p)) && s.role === 'user') return NextResponse.redirect(new URL('/dashboard', req.url));
  return NextResponse.next();
}
export const config = { matcher: ['/((?!_next|api|.*\\..*).*)'] };
