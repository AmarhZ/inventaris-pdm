export const KATEGORI = ['Elektronik', 'Mebler', 'Kendaraan', 'Pecah belah', 'Kebersihan'];
export const KONDISI = ['baik', 'rusak ringan', 'rusak berat', 'perlu perbaikan', 'dipinjam', 'aktif', 'rusak'];
const BADGE = { baik: 's', aktif: 's', 'rusak ringan': 'w', 'perlu perbaikan': 'w', dipinjam: 'w', 'rusak berat': 'd', rusak: 'd' };
export const badge = (k) => BADGE[k] || 's';
export const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
export const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);
export const tgl = (s) => (s ? new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '-');
export const waktu = (d) => new Date(d).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' });
export const STATUS_BADGE = { pending: 'w', disetujui: 's', ditolak: 'd' };
export function parseKode(raw = '') {
  const t = String(raw).trim();
  try { const o = JSON.parse(t); if (o && o.kode) return String(o.kode).trim(); } catch {}
  return t;
}
