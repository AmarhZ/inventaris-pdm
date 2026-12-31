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
export const hariIni = (plus = 0) => new Date(Date.now() + plus * 86400000).toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
export const OPNAME_BADGE = { belum: 'w', ditemukan: 's', salah_lokasi: 'w', hilang: 'd' };
export const OPNAME_LABEL = { belum: 'Belum ditemukan', ditemukan: 'Ditemukan', salah_lokasi: 'Salah lokasi', hilang: 'Hilang' };
export const RUSAK = ['rusak', 'rusak berat', 'perlu perbaikan'];
export const JENIS_SERVIS = { perbaikan: 'Perbaikan', perawatan: 'Perawatan rutin', inspeksi: 'Inspeksi' };
