import 'server-only';
import { randomBytes } from 'crypto';
import fs from 'fs/promises';
import path from 'path';
const DIR = path.join(process.cwd(), '.uploads');
// 'blob'  : Vercel Blob (produksi, butuh BLOB_READ_WRITE_TOKEN)
// 'local' : folder .uploads (hanya pengembangan lokal, atau FOTO_LOCAL=1)
export const storageMode = () => (process.env.BLOB_READ_WRITE_TOKEN ? 'blob' : process.env.NODE_ENV !== 'production' || process.env.FOTO_LOCAL === '1' ? 'local' : 'none');
export async function simpanFoto(buf, ext, contentType) {
  const mode = storageMode(), nama = randomBytes(10).toString('hex') + '.' + ext;
  if (mode === 'blob') { const { put } = await import('@vercel/blob'); return (await put('barang/' + nama, buf, { access: 'public', contentType, addRandomSuffix: false })).url; }
  if (mode === 'local') { await fs.mkdir(DIR, { recursive: true }); await fs.writeFile(path.join(DIR, nama), buf); return '/foto/' + nama; }
  throw new Error('Penyimpanan foto belum dikonfigurasi');
}
export async function hapusBerkas(url) {
  try {
    if (url.startsWith('/foto/')) await fs.unlink(path.join(DIR, path.basename(url)));
    else if (process.env.BLOB_READ_WRITE_TOKEN) { const { del } = await import('@vercel/blob'); await del(url); }
  } catch {}
}
export const bacaLokal = (nama) => fs.readFile(path.join(DIR, nama));
// Deteksi tipe dari isi berkas (bukan dari nama / MIME yang dikirim browser)
export function deteksiGambar(b) {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' };
  if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: 'png', type: 'image/png' };
  if (b.length > 12 && b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return { ext: 'webp', type: 'image/webp' };
  return null;
}
