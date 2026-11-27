import { NextResponse } from 'next/server';
// Dipakai saat cookie masih ada tetapi akunnya sudah dihapus dari database.
export async function GET(req) {
  const res = NextResponse.redirect(new URL('/login', req.url));
  res.cookies.delete('session');
  return res;
}
