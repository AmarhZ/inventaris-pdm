import { getSession } from '@/lib/session';
import { bacaLokal } from '@/lib/storage';
const TIPE = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
// Hanya untuk mode penyimpanan lokal (pengembangan). Di produksi foto disajikan langsung dari Vercel Blob.
export async function GET(_req, { params }) {
  if (!(await getSession())) return new Response('Belum login', { status: 401 });
  const { name } = await params;
  const m = /^[a-f0-9]{20}\.(jpg|png|webp)$/.exec(name);
  if (!m) return new Response('Tidak ditemukan', { status: 404 });
  try { return new Response(await bacaLokal(name), { headers: { 'Content-Type': TIPE[m[1]], 'Cache-Control': 'private, max-age=3600' } }); }
  catch { return new Response('Tidak ditemukan', { status: 404 }); }
}
